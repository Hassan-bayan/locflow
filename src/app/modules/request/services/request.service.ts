import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { BaseService } from '../../../shared/classes/base-service';
import { ITaskService, IAttachment } from '../entities/request.entity';
import { CreateRequestDto } from '../dto/create-request.dto';
import { UpdateRequestDto } from '../dto/update-request.dto';
import { AddTaskServiceDto } from '../dto/add-task-service.dto';
import { UpdateTaskServiceDto } from '../dto/update-task-service.dto';
import { RequestResponseDto } from '../dto/request-response.dto';
import { CurrentUserDto } from '../../../shared/dtos/current-user.dto';
import { UserEntity } from '../../user/entities/user.entity';
import { RequestRepository } from '../repositories/request.repository';
import * as fs from 'fs/promises';
import { join } from 'path';
import { UploadFileDto } from '../dto/upload-file.dto';

@Injectable()
export class RequestService extends BaseService {
  private readonly uploadsDir = join('uploads', 'requests');

  constructor(
    private readonly requestRepository: RequestRepository,
    private readonly sequelize: Sequelize,
  ) {
    super(requestRepository);
  }
  private async validateFileAttachments(
    attachments?: Array<{
      fileId: number;
      attachmentType: string;
      description?: string;
      isPublic: boolean;
    }>,
  ): Promise<void> {
    if (!attachments || attachments.length === 0) {
      return;
    }

    const fileIds = attachments.map((att) => att.fileId);
    const files = await this.requestRepository.validateFiles(fileIds);

    if (files.length !== fileIds.length) {
      const foundFileIds = files.map((f) => f.id);
      const missingFileIds = fileIds.filter((id) => !foundFileIds.includes(id));
      throw new BadRequestException(
        `Files not found: ${missingFileIds.join(', ')}`,
      );
    }
  }

  private async getTaskProjectUsers(taskId: number): Promise<string[]> {
    const task =
      await this.requestRepository.findTaskWithProjectDetails(taskId);

    if (!task) {
      throw new NotFoundException(`Task with ID ${taskId} not found`);
    }

    if (!task.job || !task.job.project) {
      console.warn(
        'Task or associated project not found, returning empty user list',
      );
      return [];
    }

    // Get all users assigned to this project
    const projectUsers = await this.requestRepository.findProjectUsers(
      task.job.project.id,
    );

    return projectUsers;
  }

  private async validate(
    currentUser: CurrentUserDto,
    requestDto: CreateRequestDto | UpdateRequestDto,
  ): Promise<void> {
    if (requestDto.attachments && requestDto.attachments.length > 0) {
      await this.validateFileAttachments(requestDto.attachments);
    }

    if (requestDto.deadlineDate) {
      const deadlineDate = new Date(requestDto.deadlineDate);
      if (deadlineDate <= new Date()) {
        throw new BadRequestException('Deadline must be in the future');
      }
    }

    if (requestDto.taskId) {
      const task = await this.requestRepository.findTaskWithProjectDetails(
        requestDto.taskId,
      );
      if (!task) {
        throw new NotFoundException(
          `Task with ID ${requestDto.taskId} not found`,
        );
      }
    }
  }

  async create(
    currentUser: CurrentUserDto,
    createRequestDto: CreateRequestDto,
  ): Promise<RequestResponseDto> {
    return await this.sequelize.transaction(async (transaction) => {
      await this.validate(currentUser, createRequestDto);

      const peopleArray: string[] = [];

      if (createRequestDto.taskId) {
        const projectUsers = await this.getTaskProjectUsers(
          createRequestDto.taskId,
        );

        for (const userId of projectUsers) {
          if (!peopleArray.includes(userId)) {
            peopleArray.push(userId);
          }
        }
      }

      if (createRequestDto.people && createRequestDto.people.length > 0) {
        for (const userId of createRequestDto.people) {
          if (!peopleArray.includes(userId)) {
            peopleArray.push(userId);
          }
        }
      }

      const { ...requestData } = createRequestDto;
      const createdRequest = await this.requestRepository.create(
        {
          ...requestData,
          deadlineDate: new Date(createRequestDto.deadlineDate),
          createdById: currentUser.userId,
          updatedById: currentUser.userId,
          tenantId: currentUser.tenantId,
          status: 'pending',
          people: peopleArray,
          clientInfo: createRequestDto.clientInfo || null,
          attachments: [],
        },
        { transaction },
      );

      return RequestResponseDto.fromEntity(createdRequest);
    });
  }

  async findAllRequests(
    currentUser: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    const requests = await this.requestRepository.findAllRequestsWithDetails({
      tenantId: currentUser.tenantId,
    });

    const allUserIds = new Set<string>();
    for (const request of requests) {
      if (request.people && request.people.length > 0) {
        request.people.forEach((userId) => allUserIds.add(userId));
      }
    }

    let usersMap = new Map();
    if (allUserIds.size > 0) {
      const allUsers = await this.requestRepository.findAssignedUsers(
        Array.from(allUserIds),
      );

      usersMap = new Map(allUsers.map((user) => [user.id.toString(), user]));
    }

    for (const request of requests) {
      if (request.people && request.people.length > 0) {
        const assignedUsers = request.people
          .map((userId) => usersMap.get(userId))
          .filter((user) => user !== undefined);

        (request as any).assignedPeople = assignedUsers;
      }
    }

    return RequestResponseDto.fromEntities(requests);
  }

  async findOneByUuid(
    currentUser: CurrentUserDto,
    uuid: string,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findRequestDetails({
      uuid,
      tenantId: currentUser.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.people && request.people.length > 0) {
      const assignedUsers = await this.requestRepository.findAssignedUsers(
        request.people,
      );

      (request as any).assignedPeople = assignedUsers;
    }

    return RequestResponseDto.fromEntity(request);
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateRequestDto: UpdateRequestDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid,
      tenantId: currentUser.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    await this.validate(currentUser, updateRequestDto);

    await request.update({
      ...updateRequestDto,
      updatedById: currentUser.userId,
    });

    return this.findOneByUuid(currentUser, request.uuid);
  }

  async remove(uuid: string, user: CurrentUserDto): Promise<void> {
    const request = await this.requestRepository.findOne({
      uuid: uuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (request.status !== 'pending') {
      throw new BadRequestException('Only pending requests can be deleted');
    }

    await request.destroy();
  }

  async updateStatus(
    uuid: string,
    status: string,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: uuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    await request.update({
      status,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async getRequestsByTask(
    taskId: number,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    const requests = await this.requestRepository.findRequestsByTask(
      taskId,
      user.tenantId,
    );
    return RequestResponseDto.fromEntities(requests);
  }

  async addPerson(
    requestUuid: string,
    userId: string,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });
    if (!request) {
      throw new NotFoundException('Request not found');
    }

    const userToAdd = await this.requestRepository.findUserById(Number(userId));

    if (!userToAdd) {
      throw new NotFoundException('User not found');
    }

    const currentPeople = request.people || [];

    if (currentPeople.includes(userId)) {
      throw new BadRequestException('User is already assigned to this request');
    }

    const updatedPeople = [...currentPeople, userId];

    await request.update({
      people: updatedPeople,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async removePerson(
    requestUuid: string,
    userId: number,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (!request.people || request.people.length === 0) {
      throw new BadRequestException('No people assigned to this request');
    }

    const userIdString = userId.toString();
    const updatedPeople = request.people.filter(
      (personId) => personId !== userIdString,
    );

    if (updatedPeople.length === request.people.length) {
      throw new NotFoundException('User not found in request assignments');
    }

    await request.update({
      people: updatedPeople,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async getRequestPeople(requestUuid: string): Promise<UserEntity[]> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (!request.people || request.people.length === 0) {
      return [];
    }

    const users = await this.requestRepository.findAssignedUsers(
      request.people,
    );

    return users;
  }

  async addTaskService(
    requestUuid: string,
    addTaskServiceDto: AddTaskServiceDto,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    const currentTaskServices = request.taskServices || [];

    const newTaskService = {
      ...addTaskServiceDto,
      status: addTaskServiceDto.status || 'pending',
      assignedAt: new Date(),
    };

    const updatedTaskServices = [...currentTaskServices, newTaskService];

    await request.update({
      taskServices: updatedTaskServices,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async updateTaskService(
    requestUuid: string,
    taskServiceIndex: number,
    updateTaskServiceDto: UpdateTaskServiceDto,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (!request.taskServices || request.taskServices.length === 0) {
      throw new NotFoundException('No task services found in this request');
    }

    if (
      taskServiceIndex < 0 ||
      taskServiceIndex >= request.taskServices.length
    ) {
      throw new BadRequestException('Invalid task service index');
    }

    const updatedTaskServices = [...request.taskServices];
    updatedTaskServices[taskServiceIndex] = {
      ...updatedTaskServices[taskServiceIndex],
      ...updateTaskServiceDto,
      ...(updateTaskServiceDto.status === 'completed' &&
        updatedTaskServices[taskServiceIndex].status !== 'completed' && {
          completedAt: new Date(),
        }),
    };

    await request.update({
      taskServices: updatedTaskServices,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async getTaskServices(requestUuid: string): Promise<ITaskService[]> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    return request.taskServices || [];
  }

  async removeTaskService(
    requestUuid: string,
    taskServiceIndex: number,
    user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (!request.taskServices || request.taskServices.length === 0) {
      throw new NotFoundException('No task services found in this request');
    }

    if (
      taskServiceIndex < 0 ||
      taskServiceIndex >= request.taskServices.length
    ) {
      throw new BadRequestException('Invalid task service index');
    }

    // Remove the task service at the specified index
    const updatedTaskServices = request.taskServices.filter(
      (_, index) => index !== taskServiceIndex,
    );

    await request.update({
      taskServices: updatedTaskServices,
      updatedById: user.userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async uploadFilesToRequest(
    requestUuid: string,
    user: CurrentUserDto,
    files: Express.Multer.File[],
    uploadFileDto?: UploadFileDto,
  ): Promise<RequestResponseDto> {
    const { tenantId, userId } = user;

    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
      tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    await this.ensureUploadsDirectory();

    const currentAttachments = request.attachments || [];
    const newAttachments = [];

    for (const file of files) {
      const fileId = Math.random();
      const fileName = `${fileId}-${file.originalname}`;
      const filePath = join(this.uploadsDir, fileName);

      await fs.writeFile(filePath, file.buffer);

      const attachment = {
        fileId: Number(fileId),
        originalName: file.originalname,
        fileName,
        filePath: `uploads/requests/${fileName}`,
        fileSize: file.size,
        mimeType: file.mimetype,
        attachmentType: uploadFileDto?.attachmentType || 'other',
        description: uploadFileDto?.description || file.originalname,
        isPublic: uploadFileDto?.isPublic || false,
        uploadedAt: new Date(),
        uploadedById: userId,
      };

      newAttachments.push(attachment);
    }

    const updatedAttachments = [...currentAttachments, ...newAttachments];

    await request.update({
      attachments: updatedAttachments,
      updatedById: userId,
    });

    return this.findOneByUuid(user, request.uuid);
  }

  async getRequestFile(
    requestUuid: string,
    fileId: string,
  ): Promise<{
    filePath: string;
    originalName: string;
    mimeType: string;
  }> {
    try {
      const request = await this.requestRepository.findOne({
        uuid: requestUuid,
      });

      if (!request) {
        throw new NotFoundException('Request not found');
      }

      const attachments = (request.attachments as IAttachment[]) || [];
      const fileAttachment = attachments.find(
        (att) => att.fileId.toString() === fileId,
      );

      if (!fileAttachment) {
        throw new NotFoundException('File not found in request attachments');
      }

      const absoluteFilePath = join(process.cwd(), fileAttachment.filePath);
      try {
        await fs.access(absoluteFilePath);
      } catch {
        console.error(`File not found on disk: ${absoluteFilePath}`);
        throw new NotFoundException('File not found on disk');
      }

      console.log(`Serving file: ${absoluteFilePath}`);
      return {
        filePath: absoluteFilePath,
        originalName: fileAttachment.originalName,
        mimeType: fileAttachment.mimeType || 'application/octet-stream',
      };
    } catch (error) {
      console.error('Error in getRequestFile:', error);
      throw error;
    }
  }

  private async ensureUploadsDirectory(): Promise<void> {
    try {
      await fs.access(this.uploadsDir);
    } catch {
      await fs.mkdir(this.uploadsDir, { recursive: true });
    }
  }
}
