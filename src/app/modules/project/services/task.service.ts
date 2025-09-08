import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { TaskRepository } from '../repositories/task.repository';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { CreateTaskDto } from '../dto/create-task.dto';
import { VendorService } from '../../vendor/vendor.service';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { JobService } from './jobs.service';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { TaskStatusEntity } from '../entities/task-status.entity';
import { InjectModel } from '@nestjs/sequelize';
import { CreateTaskStatusDto, SendProposalDto, UpdateProposalDto } from '../dto/create-task-status.dto';
import { TaskEntity } from '../entities/task.entity';
import { JobEntity } from '../entities/job.entity';
import { ProjectEntity } from '../entities/project.entity';
import { Op } from 'sequelize';
import { TaskFileEntity } from '../entities/task-files.entity';
import { LETaskTeamMemberEntity } from '../entities/le-team-task-.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { NotificationGateway } from './notification-gateway';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { CurrencyService } from '../../setting/currency/currency.service';
import { TaskType } from '../enums/task-type.enum';
import { ProposalStatus } from '../enums/proposal-status.enum';

@Injectable()
export class TaskService extends BaseService {

  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly jobService: JobService,
    private readonly vendorService: VendorService,
    private readonly currencyService: CurrencyService,
    private readonly calculationUnitService: CalculationUnitService,
    private readonly sequelize: Sequelize,
    @InjectModel(TaskStatusEntity)
    private readonly taskStatusModel: typeof TaskStatusEntity,

    @InjectModel(TaskFileEntity)
    private readonly taskFilesModel: typeof TaskFileEntity,

    @InjectModel(LETaskTeamMemberEntity)
    private readonly leTask: typeof LETaskTeamMemberEntity,

    @InjectModel(UserEntity)
    private readonly userModel: typeof UserEntity,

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

      const { files, leTeam, proposalVendors, ...taskData } = createTaskDto as any;

      const task = await this.taskRepository.create(
        {
          ...taskData,
          createdById: userId,
        },
        { transaction: t },
      );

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
    vendorId: number,
  ) {
    return await this.sequelize.transaction(async () => {
      const task = await this.taskRepository.findOneBy(
        { uuid },
        { tracking: true },
      );
      if (!task) {
        throw new NotFoundException('Task not found');
      }
      await this.vendorService.findOneByIdWithoutTenancy(vendorId);
      task.vendorId = vendorId;
      return await this.taskRepository.save(task);
    });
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


  async delete(user: CurrentUserDto, uuid: string): Promise<void> {
    const result = await this.taskRepository.delete({
      uuid,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }

  async createStatus(dto: CreateTaskStatusDto) {
    let order = dto.order;

    let projectId: number | null = null;
    if (dto.taskId) {
      const task = await TaskEntity.findByPk(dto.taskId, {
        include: [
          {
            model: JobEntity,
            include: [ProjectEntity],
          },
        ],
      });

      if (!task) {
        throw new NotFoundException(`Task with id ${dto.taskId} not found`);
      }

      projectId = task.job.projectId;
    }

    if (order === undefined) {
      const maxOrder = (await this.taskStatusModel.max('order', {
        where: { projectId: projectId ?? null },
      })) as number | null;

      order = (maxOrder ?? 0) + 1;
    }

    return this.taskStatusModel.create({
      name: dto.name,
      order,
      projectId,
    });
  }


  async deleteStatus(id: number) {
    // protect system statuses (1–4)
    if (id <= 4) {
      throw new BadRequestException('Default statuses cannot be deleted');
    }

    const status = await this.taskStatusModel.findByPk(id);
    if (!status) throw new NotFoundException('Status not found');

    await status.destroy();
    return { message: 'Deleted successfully' };
  }

  async sortStatuses(ids: number[]) {
    const fixedOrder = [1, 2, 3, 4];
    const seen = new Set<number>();
    let order = 1;
    let nextSystemIndex = 0;

    for (const id of ids) {
      if (seen.has(id)) continue;

      if (fixedOrder.includes(id)) {
        if (id === fixedOrder[nextSystemIndex]) {
          await this.taskStatusModel.update({ order }, { where: { id } });
          seen.add(id);
          order++;
          nextSystemIndex++;
        }
      } else {
        await this.taskStatusModel.update({ order }, { where: { id } });
        seen.add(id);
        order++;
      }
    }

    for (; nextSystemIndex < fixedOrder.length; nextSystemIndex++) {
      const id = fixedOrder[nextSystemIndex];
      if (!seen.has(id)) {
        await this.taskStatusModel.update({ order }, { where: { id } });
        seen.add(id);
        order++;
      }
    }

    return this.taskStatusModel.findAll({
      order: [['order', 'ASC']],
    });
  }





  async getStatuses(taskId: number) {
    // find task → job → project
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

    return await this.taskStatusModel.findAll({
      where: {
        [Op.or]: [
          { projectId: null },
          { projectId },
        ],
      },
      order: [
        ['order', 'ASC'],
        ['updatedAt', 'ASC'],
      ],
    });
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

  async sendProposal(currentUser: CurrentUserDto, uuid: string, body: SendProposalDto) {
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
      throw new BadRequestException(`Task with uuid ${uuid} is not freelance type`)
    }

    const existingVendors = task.proposalVendors ?? [];

    if (existingVendors.some(vendor => vendor.status === "Proposal Sent")) {
      throw new BadRequestException(
        `Task with uuid ${uuid} already sent as proposal`,
      );
    }

    const vendorIds = body.vendors.map(v => v.vendorId);
    const vendors = await Promise.all(
      vendorIds.map(id => this.vendorService.findOneByIdWithoutTenancy(id)),
    );

    const proposalVendors = await Promise.all(
      body.vendors.map(async (vendorRequest, index) => {
        const vendor = vendors[index];
        if (!vendor) return null;

        let currencyName = null;
        if (vendorRequest.currencyId) {
          const currency = await this.currencyService.findOneByIdWithoutTenancy(vendorRequest.currencyId);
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
      })
    );

    const validProposalVendors = proposalVendors.filter(v => v);

    if (validProposalVendors.length === 0) {
      throw new BadRequestException('No valid vendors found');
    }

    task.proposalVendors = validProposalVendors;
    task.setDataValue('status', 'proposal');
    await task.save();

    await Promise.all(
      validProposalVendors.map(vendor =>
        this.notificationGateway.emitToUser(
          vendor.id,
          'new_task_proposed',
          { task },
        ),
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

    const vendorId = Number(currentUser.userId);
    let proposalVendors: any[] = Array.isArray(task.proposalVendors) ? task.proposalVendors : [];

    const alreadyAccepted = proposalVendors.some(v => v.status === 'Proposal Accepted');
    if (alreadyAccepted && status === ProposalStatus.Accepted) {
      throw new BadRequestException('This task already assigned');
    }

    const idx = proposalVendors.findIndex(v => String(v.id) === String(vendorId));
    if (idx === -1) {
      throw new NotFoundException(`Vendor ${vendorId} not found in proposal list`);
    }

    const newStatus = status === ProposalStatus.Accepted ? 'Proposal Accepted' : 'Proposal Declined';

    const nextVendors = proposalVendors.map((v, i) =>
      i === idx ? { ...v, status: newStatus } : v,
    );
    task.set('proposalVendors', nextVendors);

    if (status === ProposalStatus.Accepted) {
      task.set('vendorId', vendorId);
      task.set('statusId', 2);
    } else if (Number(task.vendorId) === vendorId) {
      task.set('vendorId', null);
    }

    await task.save({ fields: ['proposalVendors', 'vendorId', 'statusId'] });

    if (status === ProposalStatus.Accepted && task.createdById) {
      this.notificationGateway.emitToUser(task.createdById, 'proposal_accepted', {
        task: {
          uuid: task.uuid,
          name: task.name,
          vendorId: vendorId,
        },
        message: `Vendor ${vendorId} accepted the proposal for task "${task.name}".`,
      });
    }

    return {
      message: `Proposal ${status.toLowerCase()} successfully`,
      task: {
        uuid: task.uuid,
        vendorId: task.vendorId,
        proposalVendors: task.proposalVendors,
        statusId: task.statusId,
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
          const currency =
            await this.currencyService.findOneByIdWithoutTenancy(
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
      { where: { uuid } }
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

  async deleteVendorProposal(currentUser: CurrentUserDto, uuid: string, vendorId: number) {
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
      vendor => vendor.status === 'Proposal Accepted',
    );

    if (hasAcceptedProposal) {
      throw new BadRequestException(
        'Cannot delete vendor proposal when one or more vendors have "Proposal Accepted" status',
      );
    }

    const vendorIndex = task.proposalVendors.findIndex(
      vendor => vendor.id == vendorId || vendor.id === vendorId.toString(),
    );

    if (vendorIndex === -1) {
      throw new NotFoundException(`Vendor with ID ${vendorId} not found in proposal`);
    }

    const deletedVendor = task.proposalVendors[vendorIndex];

    const updatedProposalVendors = task.proposalVendors.filter(
      vendor => vendor.id != vendorId && vendor.id !== vendorId.toString(),
    );

    task.proposalVendors = updatedProposalVendors;
    await task.save();

    await this.notificationGateway.emitToUser(vendorId, 'task_proposal_revoked', {
      taskId: task.id,
    });

    return {
      message: 'Vendor proposal deleted successfully',
      deletedVendor,
      remainingVendors: updatedProposalVendors,
      totalVendorsRemaining: updatedProposalVendors.length,
    };
  }

}
