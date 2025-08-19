import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { GetUser } from '../../../../app/shared/decorators/user.decorator';
import { CreateTaskDto } from '../dto/create-task.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { AssignVendorTaskDto } from '../dto/assign-vendor-task.dto';
import { CreateTaskStatusDto, SortStatusesDto } from '../dto/create-task-status.dto';
import { AnyFilesInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';

@ApiBearerAuth()
@ApiTags('Tasks')
@Controller('tasks')
export class TaskController {
  constructor(private readonly taskService: TaskService) { }

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: CreateTaskDto })
  @UseInterceptors(AnyFilesInterceptor({ dest: './uploads' }))
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createTaskDto: CreateTaskDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploadedFiles = files.map((file, index) => ({
      attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
    }));

    return this.taskService.create(user, createTaskDto, uploadedFiles);
  }


  @Get('statuses/:taskId')
  async getStatuses(@Param('taskId') taskId: number) {
    return await this.taskService.getStatuses(taskId);
  }


  @Get(':uuid')
  async findOneByUuid(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.taskService.findTaskByUuid(user, uuid);
  }

  @Delete('file/:id')
  async deleteTaskFile(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
  ) {
    return await this.taskService.deleteTaskFile(id);
  }

  @Put(':uuid')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor({ dest: './uploads' }))
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {

    // map Multer files → attachmentUrl objects
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploadedFiles = files.map((file, index) => ({
      attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
    }));

    return await this.taskService.update(user, uuid, updateTaskDto, uploadedFiles);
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


  @Post('statuses')
  async createStatus(@Body() dto: CreateTaskStatusDto) {
    return await this.taskService.createStatus(dto);
  }

  @Delete('statuses/:id')
  async deleteStatus(@Param('id') id: number) {
    return await this.taskService.deleteStatus(id);
  }

  @Patch('statuses/sort')
  async sortStatuses(@Body() orderDto: SortStatusesDto) {
    return await this.taskService.sortStatuses(orderDto.ids);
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
