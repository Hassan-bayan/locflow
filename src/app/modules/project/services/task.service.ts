import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { TaskRepository } from '../repositories/task.repository';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { CreateTaskDto } from '../dto/create-task.dto';
import { VendorService } from '../../vendor/vendor.service';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { JobService } from './jobs.service';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { AssignVendorTaskDto } from '../dto/assign-vendor-task.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { TaskStatusEntity } from '../entities/task-status.entity';
import { InjectModel } from '@nestjs/sequelize';
import { CreateTaskStatusDto } from '../dto/create-task-status.dto';
import { TaskEntity } from '../entities/task.entity';
import { JobEntity } from '../entities/job.entity';
import { ProjectEntity } from '../entities/project.entity';
import { Op } from 'sequelize';
import { TaskFileEntity } from '../entities/task-files.entity';
import { LETaskTeamMemberEntity } from '../entities/le-team-task-.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { unlink } from 'fs/promises';
import { join } from 'path';

@Injectable()
export class TaskService extends BaseService {

  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly jobService: JobService,
    private readonly vendorService: VendorService,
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

  ) {
    super(taskRepository);
  }

  private async validateTask(
    currentUser: CurrentUserDto,
    taskDto: UpdateTaskDto,
  ) {
    await this.jobService.findOneById(currentUser, taskDto.jobId);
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

      // Destructure to exclude `files` and `leTeam` from createTaskDto
      const { files, leTeam, ...taskData } = createTaskDto as any;

      // Create the task (no more leTeam array inside task table)
      const task = await this.taskRepository.create(
        {
          ...taskData,
          createdById: userId,
        },
        { transaction: t },
      );

      // Insert uploaded files (if any)
      if (uploadedFiles && uploadedFiles.length > 0) {
        await this.taskFilesModel.bulkCreate(
          uploadedFiles.map((file) => ({
            taskId: task.id,
            attachmentUrl: file.attachmentUrl,
          })),
          { transaction: t },
        );
      }

      // Insert leTeam members into join table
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
    assignVendor: AssignVendorTaskDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const task = await this.taskRepository.findOneBy(
        { uuid },
        { tracking: true },
      );
      if (!task) {
        throw new NotFoundException('Task not found');
      }
      await this.vendorService.findOne(currentUser, assignVendor.vendorId);
      Object.assign(task, assignVendor);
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
            { model: this.userModel, as: 'leTeamUsers' }, // ✅ goes through LETaskTeamMemberEntity
            this.taskFilesModel,
          ],
          transaction: t,
        },
      );



      if (!task) {
        throw new NotFoundException('Task not found');
      }

      await this.validateTask(currentUser, updateTaskDto);

      // Destructure to exclude `files` and `leTeam` from dto
      const { files, leTeam, ...taskData } = updateTaskDto as any;

      // update task core fields
      Object.assign(task, {
        ...taskData,
        updatedById: userId,
      });
      await task.save({ transaction: t });

      // ---- Update team members ----
      if (leTeam) {
        // Remove old members
        await this.leTask.destroy({
          where: { taskId: task.id },
          transaction: t,
        });

        // Insert new members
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

      // ---- Update files ----
      if (uploadedFiles && uploadedFiles.length > 0) {
        // Insert new files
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

    // resolve projectId if taskId is provided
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
    const fileUrl = fileRecord.attachmentUrl; // e.g. http://localhost:8000/uploads/abc.png
    const filename = fileUrl.split('/').pop(); // extract "abc.png"
    const filePath = join(process.cwd(), 'uploads', filename);

    try {
      await unlink(filePath);
    } catch (err) {
      console.warn(`File ${filePath} not found on disk, skipped deleting`);
    }

    return { success: true, message: 'File deleted successfully' };
  }
}
