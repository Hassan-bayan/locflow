import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { TaskRepository } from '../repositories/task.repository';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { CreateTaskDto } from '../dto/create-task.dto';
import { VendorService } from '../../vendor/vendor.service';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { JobService } from './jobs.service';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { InjectModel } from '@nestjs/sequelize';
import {
  CreateTaskStatusDto,
  SendProposalDto,
  UpdateProposalDto,
} from '../dto/create-task-status.dto';
import { TaskEntity } from '../entities/task.entity';
import { JobEntity } from '../entities/job.entity';
import { ProjectEntity } from '../entities/project.entity';
import { Op } from 'sequelize';
import { TaskFileEntity } from '../entities/task-files.entity';
import { LETaskTeamMemberEntity } from '../entities/le-team-task-.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { unlink } from 'fs/promises';
import { TaskUserEntity } from '../../user/entities/task-users-entity';
import { JobUserEntity } from '../../user/entities/job-users-entity';
import { join } from 'path';
import { NotificationGateway } from './notification-gateway';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { CurrencyService } from '../../setting/currency/currency.service';
import { TaskType } from '../enums/task-type.enum';
import { ProposalStatus } from '../enums/proposal-status.enum';
import { TaskStatusTemplateEntity } from '../entities/task-status.entity';
import { ProjectTaskStatusEntity } from '../entities/project-task-status.entity';
import { UpdateTaskUsersDto } from '../dto/update-task-users.dto';
import { VendorEntity } from '../../vendor/entities/vendor.entity';
import { LanguageEntity } from '../../setting/language/entities/language.entity';
import { PriceRateEntity } from '../../finance/price-list/entities/price-rate.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';

@Injectable()
export class TaskService extends BaseService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly jobService: JobService,
    private readonly vendorService: VendorService,
    private readonly currencyService: CurrencyService,
    private readonly calculationUnitService: CalculationUnitService,
    private readonly sequelize: Sequelize,
    @InjectModel(TaskStatusTemplateEntity)
    private readonly taskStatusModel: typeof TaskStatusTemplateEntity,

    @InjectModel(TaskFileEntity)
    private readonly taskFilesModel: typeof TaskFileEntity,

    @InjectModel(LETaskTeamMemberEntity)
    private readonly leTask: typeof LETaskTeamMemberEntity,

    @InjectModel(UserEntity)
    private readonly userModel: typeof UserEntity,

    @InjectModel(TaskUserEntity)
    private readonly taskUserModel: typeof TaskUserEntity,

    private readonly notificationGateway: NotificationGateway,
  ) {
    super(taskRepository);
  }

  private async validateTask(
    currentUser: CurrentUserDto,
    taskDto: UpdateTaskDto,
  ) {
    if (taskDto.jobId) {
      await this.jobService.findOneById(currentUser, taskDto.jobId);
    }
    if (taskDto.vendorId) {
      await this.vendorService.findOneByIdWithoutTenancy(taskDto.vendorId);
    }

    if (taskDto.calculationUnitId) {
      await this.calculationUnitService.findOneById(
        currentUser,
        taskDto.calculationUnitId,
      );
    }
  }

  async create(
    currentUser: CurrentUserDto,
    createTaskDto: CreateTaskDto,
    uploadedFiles: { attachmentUrl: string }[],
  ) {
    return await this.sequelize.transaction(async (t) => {
      await this.validateTask(currentUser, createTaskDto);

      const { userId } = currentUser;

      const { files, leTeam, proposalVendors, ...taskData } =
        createTaskDto as any;

      const task = await this.taskRepository.create(
        {
          ...taskData,
          createdById: userId,
        },
        { transaction: t },
      );

      const jobUsers = await JobUserEntity.findAll({
        where: { jobId: task.jobId },
      });
      if (jobUsers && jobUsers.length > 0) {
        const taskUserRecords = jobUsers.map((ju: any) => ({
          taskId: task.id,
          userId: ju.userId,
          role: ju.role,
        }));
        await this.taskUserModel.bulkCreate(taskUserRecords, {
          transaction: t,
          ignoreDuplicates: true,
        });
      }

      if (uploadedFiles && uploadedFiles.length > 0) {
        await this.taskFilesModel.bulkCreate(
          uploadedFiles.map((file) => ({
            taskId: task.id,
            attachmentUrl: file.attachmentUrl,
          })),
          { transaction: t },
        );
      }

      if (leTeam && leTeam.length > 0) {
        await this.leTask.bulkCreate(
          leTeam.map((memberId: number) => ({
            taskId: task.id,
            userId: memberId,
          })),
          { transaction: t },
        );
      }
      return task;
    });
  }

  async assignVendor(
    currentUser: CurrentUserDto,
    uuid: string,
    vendorUuid: string,
  ) {
    return await this.sequelize.transaction(async () => {
      const task = await this.taskRepository.findOneBy(
        { uuid },
        { tracking: true },
      );
      if (!task) {
        throw new NotFoundException('Task not found');
      }
      const vendor = await this.vendorService.findVendorByUuId(vendorUuid);

      await this.calculateTaskCost(task, vendor);

      task.vendorId = vendor.id;
      // change status to assigned
      task.statusId = 2;
      return await this.taskRepository.save(task);
    });
  }

  private async calculateTaskCost(task: TaskEntity, vendor: VendorEntity) {
    vendor = await VendorEntity.findOne({
      where: { id: vendor.id },
      include: [
        {
          model: PriceListEntity,
          include: [PriceRateEntity],
        },
      ],
    });

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    const job = await JobEntity.findOne({
      where: { id: task.jobId },
      include: [
        { model: LanguageEntity, as: 'sourceLanguage' },
        { model: LanguageEntity, as: 'targetLanguage' },
      ],
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    const sourceLangId = Number(job.sourceLanguageId);
    const targetLangId = Number(job.targetLanguageId);
    const workUnitId = Number(task.calculationUnitId || job.calculationUnitId);

    let matchingPriceRate: PriceRateEntity | undefined;

    for (const priceList of vendor.priceList || []) {
      for (const rate of priceList.priceRate || []) {
        if (
          Number(rate.sourceLanguageId) === sourceLangId &&
          Number(rate.targetLanguageId) === targetLangId &&
          Number(rate.workUnitId) === workUnitId
        ) {
          matchingPriceRate = rate;
          break;
        }
      }
      if (matchingPriceRate) break;
    }

    if (!matchingPriceRate) {
      console.error('DEBUG INFO:', {
        sourceLangId,
        targetLangId,
        workUnitId,
        vendorId: vendor.id,
        priceLists: vendor.priceList?.length,
      });

      throw new NotFoundException(
        `No matching price rate found for source language ${sourceLangId}, target language ${targetLangId}, unit ${workUnitId}`,
      );
    }

    const unitPrice = parseFloat(String(matchingPriceRate.unitPrice));
    const workQuantity = task.workQuantity || job.workQuantity;

    task.vendorCost = unitPrice * workQuantity;
    return task;
  }

  async findTaskByUuid(currentUser: CurrentUserDto, uuid: string) {
    const tasks = await this.taskRepository.findTaskByUuid({
      uuid,
    });

    if (!tasks) {
      throw new NotFoundException('Task not found');
    }
    return tasks;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateTaskDto: UpdateTaskDto,
    uploadedFiles?: { attachmentUrl: string }[],
  ) {
    return await this.sequelize.transaction(async (t) => {
      const { userId } = currentUser;

      const task = await this.taskRepository.findOne(
        { uuid },
        {
          include: [
            { model: this.userModel, as: 'leTeamUsers' },
            this.taskFilesModel,
          ],
          transaction: t,
        },
      );

      if (!task) {
        throw new NotFoundException('Task not found');
      }

      await this.validateTask(currentUser, updateTaskDto);

      const { files, leTeam, ...taskData } = updateTaskDto as any;

      Object.assign(task, {
        ...taskData,
        updatedById: userId,
      });
      await task.save({ transaction: t });

      if (leTeam) {
        await this.leTask.destroy({
          where: { taskId: task.id },
          transaction: t,
        });

        if (leTeam.length > 0) {
          await this.leTask.bulkCreate(
            leTeam.map((memberId) => ({
              taskId: task.id,
              userId: memberId,
            })),
            { transaction: t },
          );
        }
      }

      if (uploadedFiles && uploadedFiles.length > 0) {
        await this.taskFilesModel.bulkCreate(
          uploadedFiles.map((file) => ({
            taskId: task.id,
            attachmentUrl: file.attachmentUrl,
          })),
          { transaction: t },
        );
      }

      return task;
    });
  }

  async updateTaskUsers(
    currentUser: CurrentUserDto,
    uuid: string,
    body: UpdateTaskUsersDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId } = currentUser;

      const task = await this.taskRepository.findOneBy(
        { uuid, tenantId },
        { tracking: true },
      );

      if (!task) {
        throw new NotFoundException('Task not found');
      }

      const existing = await this.taskUserModel.findAll({
        where: { taskId: task.id },
        transaction,
      });

      const existingIds = existing.map((r) => r.userId);
      const newUsers = Array.isArray(body.users) ? body.users : [];
      const newIds = newUsers.map((u) => u.userId);

      const toAdd = newUsers.filter((u) => !existingIds.includes(u.userId));
      const toRemove = existingIds.filter((id) => !newIds.includes(id));

      if (toRemove.length > 0) {
        await this.taskUserModel.destroy({
          where: { taskId: task.id, userId: toRemove },
          transaction,
        });
      }

      if (toAdd.length > 0) {
        const records = toAdd.map((u) => ({
          taskId: task.id,
          userId: u.userId,
          role: u.role,
        }));
        await this.taskUserModel.bulkCreate(records, {
          transaction,
          ignoreDuplicates: true,
        });
      }

      if (body.propagate) {
        if (task.jobId) {
          // update job users
          await JobUserEntity.destroy({
            where: { jobId: task.jobId, userId: toRemove },
            transaction,
          });

          const jobRecords = toAdd.map((u) => ({
            jobId: task.jobId,
            userId: u.userId,
            role: u.role,
          }));
          if (jobRecords.length > 0) {
            await JobUserEntity.bulkCreate(jobRecords, {
              transaction,
              ignoreDuplicates: true,
            });
          }

          // update other tasks under the same job (exclude current task which was already updated above)
          const otherTasks = await TaskEntity.findAll({
            where: { jobId: task.jobId, id: { [Op.ne]: task.id } },
            attributes: ['id'],
          });
          const otherTaskIds = otherTasks.map((t: any) => t.id);
          if (otherTaskIds.length > 0) {
            await TaskUserEntity.destroy({
              where: { taskId: otherTaskIds, userId: toRemove },
              transaction,
            });

            const taskUserRecords: any[] = [];
            otherTaskIds.forEach((taskId) => {
              toAdd.forEach((u) =>
                taskUserRecords.push({
                  taskId,
                  userId: u.userId,
                  role: u.role,
                }),
              );
            });

            if (taskUserRecords.length > 0) {
              await TaskUserEntity.bulkCreate(taskUserRecords, {
                transaction,
                ignoreDuplicates: true,
              });
            }
          }
        }
      }

      return this.taskRepository.findTaskByUuid({ uuid });
    });
  }

  async delete(user: CurrentUserDto, uuid: string): Promise<void> {
    const result = await this.taskRepository.delete({
      uuid,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }

  async deleteTaskFile(id: number) {
    const fileRecord = await this.taskFilesModel.findByPk(id);

    if (!fileRecord) {
      throw new NotFoundException('File not found');
    }

    // remove from DB first
    await fileRecord.destroy({ force: true });

    // remove from filesystem
    const fileUrl = fileRecord.attachmentUrl;
    const filename = fileUrl.split('/').pop();
    const filePath = join(process.cwd(), 'uploads', filename);

    try {
      await unlink(filePath);
    } catch (err) {
      console.warn(`File ${filePath} not found on disk, skipped deleting`);
    }

    return { success: true, message: 'File deleted successfully' };
  }

  async sendProposal(
    currentUser: CurrentUserDto,
    uuid: string,
    body: SendProposalDto,
  ) {
    const task = await TaskEntity.findOne({
      where: { uuid },
      include: [
        {
          model: CalculationUnitEntity,
          attributes: ['id', 'name'],
        },
        {
          model: TaskFileEntity,
          attributes: ['id', 'attachmentUrl'],
        },
      ],
    });

    if (!task) {
      throw new NotFoundException(`Task with uuid ${uuid} not found`);
    }

    if (task.type !== TaskType.FREELANCE_TRANSLATION) {
      throw new BadRequestException(
        `Task with uuid ${uuid} is not freelance type`,
      );
    }

    const existingVendors = task.proposalVendors ?? [];

    if (existingVendors.some((vendor) => vendor.status === 'Proposal Sent')) {
      throw new BadRequestException(
        `Task with uuid ${uuid} already sent as proposal`,
      );
    }

    const vendorIds = body.vendors.map((v) => v.vendorId);
    const vendors = await Promise.all(
      vendorIds.map((id) => this.vendorService.findOneByIdWithoutTenancy(id)),
    );

    const proposalVendors = await Promise.all(
      body.vendors.map(async (vendorRequest, index) => {
        const vendor = vendors[index];
        if (!vendor) return null;

        let currencyName = null;
        if (vendorRequest.currencyId) {
          const currency = await this.currencyService.findOneByIdWithoutTenancy(
            vendorRequest.currencyId,
          );
          currencyName = currency?.name || null;
        }

        return {
          id: vendor.id,
          name: vendor.name,
          status: 'Proposal Sent',
          unitPrice: vendorRequest.unitPrice,
          currencyId: vendorRequest.currencyId,
          currency: currencyName,
        };
      }),
    );

    const validProposalVendors = proposalVendors.filter((v) => v);

    if (validProposalVendors.length === 0) {
      throw new BadRequestException('No valid vendors found');
    }

    task.proposalVendors = validProposalVendors;
    task.setDataValue('status', 'proposal');
    await task.save();

    await Promise.all(
      validProposalVendors.map((vendor) =>
        this.notificationGateway.emitToUser(vendor.id, 'new_task_proposed', {
          task,
        }),
      ),
    );

    return {
      message: 'Proposals sent successfully',
      proposalVendors: validProposalVendors,
    };
  }

  async proposalAction(
    currentUser: CurrentUserDto,
    uuid: string,
    status: ProposalStatus,
  ) {
    const task = await TaskEntity.findOne({ where: { uuid } });
    if (!task) throw new NotFoundException(`Task with uuid ${uuid} not found`);

    // ensure vendor exists for current user
    const vendor = await VendorEntity.findOne({
      where: { userId: currentUser.userId },
    });
    if (!vendor)
      throw new NotFoundException(
        `Vendor for user ${currentUser.userId} not found`,
      );

    let proposalVendors: any[] = Array.isArray(task.proposalVendors)
      ? task.proposalVendors
      : [];

    const alreadyAccepted = proposalVendors.some(
      (v) => v.status === 'Proposal Accepted',
    );
    if (alreadyAccepted && status === ProposalStatus.Accepted) {
      throw new BadRequestException('This task already assigned');
    }

    const idx = proposalVendors.findIndex(
      (v) => String(v.id) === String(vendor.id),
    );
    if (idx === -1) {
      throw new NotFoundException(
        `Vendor ${vendor.id} not found in proposal list`,
      );
    }

    const newStatus =
      status === ProposalStatus.Accepted
        ? 'Proposal Accepted'
        : 'Proposal Declined';

    const nextVendors = proposalVendors.map((v, i) =>
      i === idx ? { ...v, status: newStatus } : v,
    );

    task.set('proposalVendors', nextVendors);

    // always include vendorCost when we change vendor assignment
    const fieldsToSave = [
      'proposalVendors',
      'vendorId',
      'statusId',
      'vendorCost',
    ];

    if (status === ProposalStatus.Accepted) {
      task.set('vendorId', vendor.id);

      // Get unitPrice from the proposal
      const proposalUnitPrice = proposalVendors[idx].unitPrice;

      if (proposalUnitPrice !== undefined && proposalUnitPrice !== null) {
        // Use unitPrice from proposal
        const job = await JobEntity.findOne({ where: { id: task.jobId } });
        if (!job) {
          throw new NotFoundException('Job not found');
        }

        const unitPrice = parseFloat(String(proposalUnitPrice));
        const workQuantity = task.workQuantity || job.workQuantity;
        task.set('vendorCost', unitPrice * workQuantity);
      } else {
        // Fallback to calculateTaskCost if unitPrice not in proposal
        const vendorCost = await this.vendorService.findVendorByUuId(
          vendor.uuid,
        );
        await this.calculateTaskCost(task, vendorCost);
      }

      task.set('statusId', 2);
    } else if (Number(task.vendorId) === vendor.id) {
      // vendor was unassigned -> clear vendorId and vendorCost
      task.set('vendorId', null);
      task.set('vendorCost', null);
    }

    await task.save({ fields: fieldsToSave });

    if (status === ProposalStatus.Accepted && task.createdById) {
      this.notificationGateway.emitToUser(
        task.createdById,
        'proposal_accepted',
        {
          task: {
            uuid: task.uuid,
            name: task.name,
            vendorId: vendor.id,
          },
          message: `Vendor ${vendor.id} accepted the proposal for task "${task.name}".`,
        },
      );
    }

    return {
      message: `Proposal ${status.toLowerCase()} successfully`,
      task: {
        uuid: task.uuid,
        vendorId: task.vendorId,
        proposalVendors: task.proposalVendors,
        statusId: task.statusId,
        vendorCost: task.vendorCost,
      },
    };
  }

  async updateProposal(
    currentUser: CurrentUserDto,
    uuid: string,
    body: UpdateProposalDto,
  ) {
    const task = await TaskEntity.findOne({
      where: { uuid },
    });

    if (!task) {
      throw new NotFoundException(`Task with uuid ${uuid} not found`);
    }

    if (!task.proposalVendors || !Array.isArray(task.proposalVendors)) {
      throw new BadRequestException('Task has no proposal vendors to update');
    }

    const hasAcceptedProposal = task.proposalVendors.some(
      (vendor) => vendor.status === 'Proposal Accepted',
    );

    if (hasAcceptedProposal) {
      throw new BadRequestException(
        'Cannot update proposal since it is already calimed by vendor',
      );
    }

    const updatedProposalVendors = [...task.proposalVendors];

    if (body.vendors && body.vendors.length > 0) {
      for (const vendorUpdate of body.vendors) {
        const vendorIndex = updatedProposalVendors.findIndex(
          (v) =>
            v.id === vendorUpdate.vendorId ||
            v.id === vendorUpdate.vendorId.toString(),
        );

        if (vendorIndex === -1) {
          throw new BadRequestException(
            `Vendor with ID ${vendorUpdate.vendorId} not found in proposal`,
          );
        }

        const existingVendor = { ...updatedProposalVendors[vendorIndex] };

        if (vendorUpdate.unitPrice !== undefined) {
          existingVendor.unitPrice = vendorUpdate.unitPrice;
        }

        if (vendorUpdate.currencyId !== undefined) {
          const currency = await this.currencyService.findOneByIdWithoutTenancy(
            vendorUpdate.currencyId,
          );

          if (!currency) {
            throw new BadRequestException(
              `Currency with ID ${vendorUpdate.currencyId} not found`,
            );
          }

          existingVendor.currencyId = vendorUpdate.currencyId;
          existingVendor.currency = currency.name;
        }

        updatedProposalVendors[vendorIndex] = existingVendor;
      }
    }

    await TaskEntity.update(
      { proposalVendors: updatedProposalVendors },
      { where: { uuid } },
    );

    const updatedVendorIds = body.vendors?.map((v) => String(v.vendorId)) || [];

    let updatedVendorsOnly: any[] = [];
    if (updatedVendorIds.length > 0) {
      updatedVendorsOnly = updatedProposalVendors.filter((vendor) =>
        updatedVendorIds.includes(String(vendor.id)),
      );

      await Promise.all(
        updatedVendorIds.map((vendorId) =>
          this.notificationGateway.emitToUser(
            Number(vendorId),
            'task_proposal_updated',
            { task, updatedVendorsOnly },
          ),
        ),
      );
    }

    return {
      message: 'Proposal updated successfully',
      proposalVendors: updatedVendorsOnly,
    };
  }

  async deleteVendorProposal(
    currentUser: CurrentUserDto,
    uuid: string,
    vendorId: number,
  ) {
    const task = await TaskEntity.findOne({
      where: { uuid },
    });

    if (!task) {
      throw new NotFoundException(`Task with uuid ${uuid} not found`);
    }

    if (!task.proposalVendors || !Array.isArray(task.proposalVendors)) {
      throw new BadRequestException('Task has no proposal vendors');
    }

    const hasAcceptedProposal = task.proposalVendors.some(
      (vendor) => vendor.status === 'Proposal Accepted',
    );

    if (hasAcceptedProposal) {
      throw new BadRequestException(
        'Cannot delete vendor proposal when one or more vendors have "Proposal Accepted" status',
      );
    }

    const vendorIndex = task.proposalVendors.findIndex(
      (vendor) => vendor.id == vendorId || vendor.id === vendorId.toString(),
    );

    if (vendorIndex === -1) {
      throw new NotFoundException(
        `Vendor with ID ${vendorId} not found in proposal`,
      );
    }

    const deletedVendor = task.proposalVendors[vendorIndex];

    const updatedProposalVendors = task.proposalVendors.filter(
      (vendor) => vendor.id != vendorId && vendor.id !== vendorId.toString(),
    );

    task.proposalVendors = updatedProposalVendors;
    await task.save();

    await this.notificationGateway.emitToUser(
      vendorId,
      'task_proposal_revoked',
      {
        taskId: task.id,
      },
    );

    return {
      message: 'Vendor proposal deleted successfully',
      deletedVendor,
      remainingVendors: updatedProposalVendors,
      totalVendorsRemaining: updatedProposalVendors.length,
    };
  }

  async updateTaskStatus(taskId: number, statusId: number) {
    if ([1, 2, 3, 4].includes(statusId)) {
      throw new BadRequestException('Cannot update to a default status');
    }

    const task = await TaskEntity.findByPk(taskId, {
      include: [
        {
          model: JobEntity,
          include: [ProjectEntity],
        },
      ],
    });

    if (!task) {
      throw new NotFoundException(`Task with id ${taskId} not found`);
    }

    const projectId = task.job.projectId;

    const projectStatus = await ProjectTaskStatusEntity.findOne({
      where: { id: statusId, projectId },
    });

    if (!projectStatus) {
      throw new BadRequestException(
        `Status ${statusId} does not belong to project ${projectId}`,
      );
    }

    task.statusId = statusId;
    await task.save();

    return {
      message: 'Task status updated successfully',
      task,
    };
  }
}
