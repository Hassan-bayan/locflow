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
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { UpdateTaskDto } from '../dto/update-task.dto';
import { UpdateTaskUsersDto } from '../dto/update-task-users.dto';
import {
  CreateTaskStatusDto,
  SendProposalDto,
  SortStatusesDto,
  UpdateProposalDto,
} from '../dto/create-task-status.dto';
import {
  AnyFilesInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import { Request } from 'express';
import { VendorGuard } from '../../auth/guards/vendor.guard';
import { ProposalStatus } from '../enums/proposal-status.enum';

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
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        jobId: {
          type: 'number',
          description: 'Job ID',
          nullable: true,
        },
        statusId: {
          type: 'number',
          description: 'Status ID',
          nullable: true,
        },
        files: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          description: 'Optional file attachments',
        },
      },
    },
  })
  @UseInterceptors(AnyFilesInterceptor({ dest: './uploads' }))
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const uploadedFiles = files?.map((file) => ({
      attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
    })) || [];

    return await this.taskService.update(
      user,
      uuid,
      updateTaskDto,
      uploadedFiles,
    );
  }

  @Put(':uuid/users')
  async updateUsers(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() body: UpdateTaskUsersDto,
  ) {
    return await this.taskService.updateTaskUsers(user, uuid, body);
  }

  @Put(':uuid/assign-vendor/:vendorUuid')
  async assignVendor(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Param('vendorUuid') vendorUuid: string,
  ) {
    return await this.taskService.assignVendor(user, uuid, vendorUuid);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.taskService.delete(user, uuid);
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
  @ApiQuery({ name: 'status', enum: ProposalStatus, required: true })
  @Post(':uuid/proposal-action')
  async proposalAction(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Query('status') status: ProposalStatus,
  ) {
    return await this.taskService.proposalAction(currentUser, uuid, status);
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

  @Patch(':taskId/updateTaskStatus/:statusId')
  async updateTaskStatus(
    @Param('taskId') taskId: number,
    @Param('statusId') statusId: number
  ) {
    return this.taskService.updateTaskStatus(taskId, statusId)
  }
}
