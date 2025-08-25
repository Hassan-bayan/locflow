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
  Query,
  Req,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { TaskService } from '../services/task.service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { GetUser } from '../../../../app/shared/decorators/user.decorator';
import { CreateTaskDto } from '../dto/create-task.dto';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { CreateTaskStatusDto, SendProposalDto, SortStatusesDto, UpdateProposalDto } from '../dto/create-task-status.dto';
import { AnyFilesInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { VendorGuard } from '../../auth/guards/vendor.guard';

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

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploadedFiles = files.map((file, index) => ({
      attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
    }));

    return await this.taskService.update(user, uuid, updateTaskDto, uploadedFiles);
  }

  @Put(':uuid/assign-vendor/:vendorId')
  async assignVendor(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Param('vendorId') vendorId: number,
  ) {
    return await this.taskService.assignVendor(user, uuid, vendorId);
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

  @Post(':uuid/send-proposal')
  async sendProposal(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() body: SendProposalDto,
  ) {
    return await this.taskService.sendProposal(currentUser, uuid, body);
  }

  @UseGuards(VendorGuard)
  @Post(':uuid/proposal-action')
  async proposalAction(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Query('status') status: string,
  ) {
    // strict validation
    if (status !== 'Accepted' && status !== 'Declined') {
      throw new BadRequestException(`Status must be either 'Accepted' or 'Declined'`);
    }

    return await this.taskService.proposalAction(currentUser, uuid, status as 'Accepted' | 'Declined');
  }

  @Put(':uuid/proposal')
  async updateProposal(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() body: UpdateProposalDto,
  ) {
    return this.taskService.updateProposal(user, uuid, body);
  }

  @Delete(':uuid/vendorProposal/:vendorId')
  async deleteVendorProposal(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Param('vendorId') vendorId: string,
  ) {
    return this.taskService.deleteVendorProposal(user, uuid, parseInt(vendorId));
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
