import { Injectable } from '@nestjs/common';
import { RequestEntity } from '../entities/request.entity';
import { RequestFileEntity } from '../entities/request-file.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { UserEntity } from '../../user/entities/user.entity';
import { TaskEntity } from '../../project/entities/task.entity';
import { ProjectEntity } from '../../project/entities/project.entity';
import { JobEntity } from '../../project/entities/job.entity';
import { FileEntity } from '../../file-manager/entities/file.entity';
import { ProjectUserEntity } from '../../user/entities/project-users.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { ExtendPaginationDto } from 'src/app/shared/dtos/extend-pagination.dto';

@Injectable()
export class RequestRepository extends BaseRepository<RequestEntity> {
  constructor(
    @InjectModel(RequestEntity)
    private readonly requestModel: typeof RequestEntity,
  ) {
    super(requestModel);
  }

  /**
   * Extend the base findAllBy method to add deadline date filtering logic
   * specific to requests while keeping the base repository generic
   */
  async findAllBy(
    paginationDto: PaginationDto,
    extendPaginationDto: ExtendPaginationDto = {
      relations: [],
      select: [],
      exclude: [],
      softDelete: false,
      groupBy: [],
    },
  ) {
    console.log('RequestRepository.findAllBy called');

    const processedPaginationDto = this.preprocessRequestFilters(paginationDto);

    const result = await super.findAllBy(
      processedPaginationDto,
      extendPaginationDto,
    );

    return result;
  }
  /**
   * Pre-process filters to handle deadline date and task service filtering specifically for requests
   */
  private preprocessRequestFilters(
    paginationDto: PaginationDto,
  ): PaginationDto {
    if (!paginationDto.filters || paginationDto.filters.length === 0) {
      return paginationDto;
    }

    console.log(
      'Original filters:',
      JSON.stringify(paginationDto.filters, null, 2),
    );

    const processedFilters = [];

    for (const filter of paginationDto.filters) {
      const { field, value, operator } = filter;

      console.log('Processing filter:', { field, value, operator });

      if (field === 'deadlineDate' || field === 'deadline_date') {
        if (!operator || operator === 'equals' || operator === 'dateEquals') {
          const dateValue = new Date(value);
          if (!isNaN(dateValue.getTime())) {
            processedFilters.push({
              ...filter,
              field: 'deadlineDate',
              operator: 'dateEquals',
            });
            continue;
          }
        }
        processedFilters.push(filter);
        continue;
      }

      if (field === 'sourceLanguage' || field === 'source_language') {
        processedFilters.push({
          field: 'task_services',
          value: value,
          operator: 'jsonArrayContainsObject',
          jsonPath: 'sourceLanguage',
        });
        continue;
      }

      if (field === 'targetLanguage' || field === 'target_language') {
        processedFilters.push({
          field: 'task_services',
          value: value,
          operator: 'jsonArrayContainsObject',
          jsonPath: 'targetLanguage',
        });
        continue;
      }
      processedFilters.push(filter);
    }

    return {
      ...paginationDto,
      filters: processedFilters,
    };
  }

  async findRequestsByTask(taskId: number, tenantId: number) {
    return await this.requestModel.findAll({
      where: {
        taskId,
        tenantId,
      },
      include: [{ association: 'task' }],
      order: [['createdAt', 'DESC']],
    });
  }

  async findRequestWithAttachments(requestId: number, tenantId: number) {
    return await this.requestModel.findOne({
      where: {
        id: requestId,
        tenantId,
      },
      include: [
        {
          association: 'attachments',
          include: [{ association: 'file' }],
        },
      ],
    });
  }

  async findRequestWithAttachmentsByUuid(
    requestUuid: string,
    tenantId: number,
  ) {
    return await this.requestModel.findOne({
      where: {
        uuid: requestUuid,
        tenantId,
      },
      include: [
        {
          association: 'attachments',
          include: [{ association: 'file' }],
        },
      ],
    });
  }

  async findRequestDetails(filters: WhereOptions<Attributes<RequestEntity>>) {
    const request = await this.requestModel.findOne({
      where: filters,
      include: [
        {
          model: UserEntity,
          as: 'createdBy',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: UserEntity,
          as: 'updatedBy',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: TaskEntity,
          as: 'task',
          include: [
            {
              model: JobEntity,
              as: 'job',
              include: [
                {
                  model: ProjectEntity,
                  as: 'project',
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
        },
        {
          model: JobEntity,
          as: 'job',
          include: [
            {
              model: ProjectEntity,
              as: 'project',
              attributes: ['id', 'name'],
            },
          ],
        },
        {
          model: RequestFileEntity,
          as: 'files',
          attributes: ['id', 'uuid', 'direction', 'attachmentUrl', 'createdAt'],
        },
      ],
    });

    return request?.get({ plain: true }) ?? null;
  }

  async findAllRequestsWithDetails(
    paginationDto: PaginationDto,
    tenantId: number,
  ) {
    const enhancedPaginationDto = {
      ...paginationDto,
      filters: [
        ...(paginationDto.filters || []),
        { field: 'tenantId', value: tenantId },
      ],
    };

    const extendPaginationDto: ExtendPaginationDto = {
      relations: [
        {
          model: UserEntity,
          as: 'createdBy',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: UserEntity,
          as: 'updatedBy',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          model: TaskEntity,
          as: 'task',
          include: [
            {
              model: JobEntity,
              as: 'job',
              include: [
                {
                  model: ProjectEntity,
                  as: 'project',
                  attributes: ['id', 'name'],
                },
              ],
            },
          ],
        },
        {
          model: JobEntity,
          as: 'job',
          include: [
            {
              model: ProjectEntity,
              as: 'project',
              attributes: ['id', 'name'],
            },
          ],
        },
        {
          model: RequestFileEntity,
          as: 'files',
          attributes: ['id', 'uuid', 'direction', 'attachmentUrl', 'createdAt'],
        },
      ],
      softDelete: false,
      select: [],
      exclude: [],
      groupBy: [],
    };

    return await this.findAllBy(enhancedPaginationDto, extendPaginationDto);
  }

  async findAssignedUsers(userIds: string[]) {
    return await UserEntity.findAll({
      where: {
        id: userIds.map((id) => Number(id)),
      },
      attributes: ['id', 'firstName', 'lastName', 'email'],
    });
  }

  async findFilesById(fileIds: number[]) {
    return await FileEntity.findAll({
      where: { id: fileIds },
      include: [
        {
          model: UserEntity,
          as: 'createdBy',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
    });
  }

  async validateFiles(fileIds: number[]) {
    return await FileEntity.findAll({
      where: {
        id: fileIds,
      },
    });
  }

  async findTaskWithProjectDetails(taskId: number) {
    const basicTask = await TaskEntity.findOne({
      where: { id: taskId },
    });

    if (!basicTask) {
      return null;
    }

    const task = await TaskEntity.findOne({
      where: { id: taskId },
      include: [
        {
          model: JobEntity,
          as: 'job',
          required: false,
          include: [
            {
              model: ProjectEntity,
              as: 'project',
              required: false,
              attributes: ['id', 'tenantId'],
            },
          ],
        },
      ],
    });

    return task;
  }

  async findJobWithProjectDetails(jobId: number) {
    const basicJob = await JobEntity.findOne({
      where: { id: jobId },
    });

    if (!basicJob) {
      return null;
    }

    const job = await JobEntity.findOne({
      where: { id: jobId },
      include: [
        {
          model: ProjectEntity,
          as: 'project',
          required: false,
          attributes: ['id', 'tenantId'],
        },
      ],
    });

    return job;
  }

  async findUserById(userId: number) {
    console.log('Finding user by ID:', userId);
    return await UserEntity.findOne({
      where: {
        id: userId,
      },
    });
  }

  async findProjectUsers(projectId: number): Promise<string[]> {
    const projectUsers = await ProjectUserEntity.findAll({
      where: {
        projectId,
      },
      include: [
        {
          model: UserEntity,
          as: 'user',
          attributes: ['id'],
        },
      ],
    });

    return projectUsers.map((pu) => pu.userId.toString());
  }
}
