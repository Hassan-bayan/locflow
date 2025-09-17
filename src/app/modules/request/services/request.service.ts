import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { InjectModel } from '@nestjs/sequelize';
import { BaseService } from '../../../shared/classes/base-service';
import { ITaskService } from '../entities/request.entity';
import { CreateRequestDto } from '../dto/create-request.dto';
import { UpdateRequestDto } from '../dto/update-request.dto';
import { AddTaskServiceDto } from '../dto/add-task-service.dto';
import { UpdateTaskServiceDto } from '../dto/update-task-service.dto';
import { RequestResponseDto } from '../dto/request-response.dto';
import { CurrentUserDto } from '../../../shared/dtos/current-user.dto';
import { UserEntity } from '../../user/entities/user.entity';
import { RequestRepository } from '../repositories/request.repository';
import {
  RequestFileDirection,
  RequestFileEntity,
} from '../entities/request-file.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Injectable()
export class RequestService extends BaseService {
  constructor(
    private readonly requestRepository: RequestRepository,
    private readonly sequelize: Sequelize,
    @InjectModel(RequestFileEntity)
    private readonly requestFileModel: typeof RequestFileEntity,
  ) {
    super(requestRepository);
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

    const projectUsers = await this.requestRepository.findProjectUsers(
      task.job.project.id,
    );

    return projectUsers;
  }

  private async getJobProjectUsers(jobId: number): Promise<string[]> {
    const job = await this.requestRepository.findJobWithProjectDetails(jobId);

    if (!job) {
      throw new NotFoundException(`Job with ID ${jobId} not found`);
    }

    if (!job.project) {
      console.warn(
        'Job or associated project not found, returning empty user list',
      );
      return [];
    }

    const projectUsers = await this.requestRepository.findProjectUsers(
      job.project.id,
    );

    return projectUsers;
  }

  private async validate(
    currentUser: CurrentUserDto,
    requestDto: CreateRequestDto | UpdateRequestDto,
  ): Promise<void> {
    if (requestDto.deadlineDate) {
      const deadlineDate = new Date(requestDto.deadlineDate);
      if (deadlineDate <= new Date()) {
        throw new BadRequestException('Deadline must be in the future');
      }
    }

    const createDto = requestDto as CreateRequestDto;

    if (createDto.taskId && createDto.requestType === 'vm') {
      throw new BadRequestException(
        'VM requests cannot have a taskId, only jobId is allowed',
      );
    }

    if (
      createDto.jobId &&
      (createDto.requestType === 'dtp' || createDto.requestType === 'le')
    ) {
      throw new BadRequestException(
        `${createDto.requestType.toUpperCase()} requests cannot have a jobId, only taskId is allowed`,
      );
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

    if ((requestDto as CreateRequestDto).jobId) {
      const job = await this.requestRepository.findJobWithProjectDetails(
        (requestDto as CreateRequestDto).jobId,
      );
      if (!job) {
        throw new NotFoundException(
          `Job with ID ${(requestDto as CreateRequestDto).jobId} not found`,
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

      if (createRequestDto.requestType === 'vm' && createRequestDto.jobId) {
        const projectUsers = await this.getJobProjectUsers(
          createRequestDto.jobId,
        );

        for (const userId of projectUsers) {
          if (!peopleArray.includes(userId)) {
            peopleArray.push(userId);
          }
        }
      } else if (createRequestDto.taskId) {
        const projectUsers = await this.getTaskProjectUsers(
          createRequestDto.taskId,
        );

        for (const userId of projectUsers) {
          if (!peopleArray.includes(userId)) {
            peopleArray.push(userId);
          }
        }
      }

      // Add any additional people provided in the request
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
          expectedTaT: createRequestDto.expectedTaT
            ? new Date(createRequestDto.expectedTaT)
            : null,
          createdById: currentUser.userId,
          updatedById: currentUser.userId,
          tenantId: currentUser.tenantId,
          status: 'pending',
          people: peopleArray,
          clientInfo: createRequestDto.clientInfo || null,
        },
        { transaction },
      );

      return RequestResponseDto.fromEntity(createdRequest);
    });
  }

  async findAllRequests(
    currentUser: CurrentUserDto,
    paginationDto: PaginationDto,
  ): Promise<{
    data: RequestResponseDto[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const result = await this.requestRepository.findAllRequestsWithDetails(
      paginationDto,
      currentUser.tenantId,
    );

    const allUserIds = new Set<string>();
    for (const request of result.data) {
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

    for (const request of result.data) {
      if (request.people && request.people.length > 0) {
        const assignedUsers = request.people
          .map((userId) => usersMap.get(userId))
          .filter((user) => user !== undefined);

        (request as any).assignedPeople = assignedUsers;
      }
    }

    return {
      data: RequestResponseDto.fromEntities(result.data),
      pagination: {
        page: paginationDto.page,
        limit: paginationDto.limit,
        total: result.totalCount,
        totalPages: result.totalPage,
        hasNext: paginationDto.page < result.totalPage,
        hasPrev: paginationDto.page > 1,
      },
    };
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

  async getTaskServices(
    requestUuid: string,
    paginationDto?: PaginationDto,
  ): Promise<{
    data: ITaskService[];
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    const allTaskServices = request.taskServices || [];

    if (!paginationDto) {
      return {
        data: allTaskServices,
      };
    }

    const { page, limit } = paginationDto;
    const total = allTaskServices.length;
    const totalPages = Math.ceil(total / limit);
    const offset = (page - 1) * limit;
    const paginatedTaskServices = allTaskServices.slice(offset, offset + limit);

    return {
      data: paginatedTaskServices,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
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
    baseUrl: string,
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

    return await this.sequelize.transaction(async (transaction) => {
      const uploadedFiles = files.map((file) => ({
        requestId: request.id,
        attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
        direction: RequestFileDirection.IN,
        createdById: userId,
        updatedById: userId,
        tenantId,
      }));

      await this.requestFileModel.bulkCreate(uploadedFiles, { transaction });

      await request.update(
        {
          updatedById: userId,
        },
        { transaction },
      );

      return this.findOneByUuid(user, request.uuid);
    });
  }

  async getRequestFile(
    requestUuid: string,
    fileId: number,
  ): Promise<RequestFileEntity> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    const file = await this.requestFileModel.findOne({
      where: {
        id: fileId,
        requestId: request.id,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    return file;
  }

  async deleteRequestFile(
    requestUuid: string,
    fileId: number,
    user: CurrentUserDto,
  ): Promise<void> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    const file = await this.requestFileModel.findOne({
      where: {
        id: fileId,
        requestId: request.id,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    await file.destroy();
  }

  async getRequestFiles(
    requestUuid: string,
    user: CurrentUserDto,
  ): Promise<RequestFileEntity[]> {
    const request = await this.requestRepository.findOne({
      uuid: requestUuid,
      tenantId: user.tenantId,
    });

    if (!request) {
      throw new NotFoundException('Request not found');
    }

    return await this.requestFileModel.findAll({
      where: {
        requestId: request.id,
      },
      order: [['createdAt', 'DESC']],
    });
  }
}
