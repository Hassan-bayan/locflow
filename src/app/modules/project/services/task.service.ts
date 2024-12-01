import { Injectable, NotFoundException } from '@nestjs/common';
import { Sequelize } from 'sequelize-typescript';
import { TaskRepository } from '../repositories/task.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateTaskDto } from '../dto/create-task.dto';
import { VendorService } from '../../vendor/vendor.service';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { JobService } from './jobs.service';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { AssignVendorTaskDto } from '../dto/assign-vendor-task.dto';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class TaskService extends BaseService {
  constructor(
    private readonly taskRepository: TaskRepository,
    private readonly jobService: JobService,
    private readonly vendorService: VendorService,
    private readonly calculationUnitService: CalculationUnitService,
    private readonly sequelize: Sequelize,
  ) {
    super(taskRepository);
  }

  private async validateTask(
    currentUser: CurrentUserDto,
    taskDto: UpdateTaskDto,
  ) {
    await this.jobService.findOneById(currentUser, taskDto.jobId);
    if (taskDto.vendorId) {
      await this.vendorService.findOne(currentUser, taskDto.vendorId);
    }

    if (taskDto.calculationUnitId) {
      await this.calculationUnitService.findOneById(
        currentUser,
        taskDto.calculationUnitId,
      );
    }
  }

  async create(currentUser: CurrentUserDto, createTaskDto: CreateTaskDto) {
    return await this.sequelize.transaction(async () => {
      await this.validateTask(currentUser, createTaskDto);

      const { userId } = currentUser;

      return await this.taskRepository.create({
        ...createTaskDto,
        createdById: userId
      });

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
  ) {
    return await this.sequelize.transaction(async () => {
      const { userId }= currentUser;
      const checkTask = await this.taskRepository.findOneBy(
        {
          uuid,
        },
        { tracking: true },
      );
      if (!checkTask) {
        throw new NotFoundException('Task not found');
      }
      await this.validateTask(currentUser, updateTaskDto);
      Object.assign(checkTask, updateTaskDto);

      return await this.taskRepository.save({...checkTask,updatedById: userId});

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
}
