import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CreateTaskDto } from '../dto/create-task.dto';
import { ApiTags } from '@nestjs/swagger';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { AssignVendorTaskDto } from '../dto/assign-vendor-task.dto';

@ApiTags('tasks')
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createTaskDto: CreateTaskDto,
  ) {
    return await this.taskService.create(user, createTaskDto);
  }

  @Get(':uuid')
  async findOneByUuid(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.taskService.findTaskByUuid(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateTaskDto: UpdateTaskDto,
  ) {
    return await this.taskService.update(user, uuid, updateTaskDto);
  }

  @Put(':uuid/assign-vendor')
  async assignVendor(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() assignVendorTaskDto: AssignVendorTaskDto,
  ) {
    return await this.taskService.assignVendor(user, uuid, assignVendorTaskDto);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.taskService.delete(user, uuid);
  }

  // @Put(':uuid/restore')
  // async restore(
  //   @GetUser('tenantId') user: CurrentUserDto,
  //   @Param('uuid') uuid: string,
  // ) {
  //   const res = await this.taskService.restore(user, uuid);
  //   return res;
  // }

  // @Delete(':uuid/force-delete')
  // async forceDelete(
  //   @GetUser('tenantId') user: CurrentUserDto,
  //   @Param('uuid') uuid: string,
  // ) {
  //   await this.taskService.forceDelete(user, uuid);
  // }
}
