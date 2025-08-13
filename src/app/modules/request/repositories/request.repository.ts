import { Injectable } from '@nestjs/common';
import { RequestEntity } from '../entities/request.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { UserEntity } from '../../user/entities/user.entity';
import { TaskEntity } from '../../project/entities/task.entity';
import { ProjectEntity } from '../../project/entities/project.entity';
import { JobEntity } from '../../project/entities/job.entity';
import { FileEntity } from '../../file-manager/entities/file.entity';

@Injectable()
export class RequestRepository extends BaseRepository<RequestEntity> {
  constructor(
    @InjectModel(RequestEntity)
    private readonly requestModel: typeof RequestEntity,
  ) {
    super(requestModel);
  }

  async findRequestsByTask(taskId: number, tenantId: number) {
    return await this.requestModel.findAll({
      where: {
        taskId,
        tenantId,
      },
      include: [{ association: 'client' }, { association: 'assignedTo' }],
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
          include: [
            {
              model: JobEntity,
              include: [
                {
                  model: ProjectEntity,
                  attributes: ['id', 'name', 'primaryPMId', 'secondaryPMId'],
                  include: [
                    {
                      model: UserEntity,
                      as: 'primaryPM',
                      attributes: ['id', 'firstName', 'lastName', 'email'],
                    },
                    {
                      model: UserEntity,
                      as: 'secondaryPM',
                      attributes: ['id', 'firstName', 'lastName', 'email'],
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    });

    return request?.get({ plain: true }) ?? null;
  }

  async findAllRequestsWithDetails(
    filters: WhereOptions<Attributes<RequestEntity>>,
  ) {
    const requests = await this.requestModel.findAll({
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
          include: [
            {
              model: JobEntity,
              include: [
                {
                  model: ProjectEntity,
                  attributes: ['id', 'name', 'primaryPMId', 'secondaryPMId'],
                },
              ],
            },
          ],
        },
      ],
      order: [['createdAt', 'DESC']],
    });

    return requests;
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
          required: false,
          include: [
            {
              model: ProjectEntity,
              required: false,
              attributes: ['id', 'primaryPMId', 'secondaryPMId', 'tenantId'],
            },
          ],
        },
      ],
    });

    return task;
  }

  async findUserById(userId: number) {
    console.log('Finding user by ID:', userId);
    return await UserEntity.findOne({
      where: {
        id: userId,
      },
    });
  }
}
