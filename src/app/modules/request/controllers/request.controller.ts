import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  UploadedFiles,
  UseInterceptors,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { RequestService } from '../services/request.service';
import { CreateRequestDto } from '../dto/create-request.dto';
import { UpdateRequestDto } from '../dto/update-request.dto';
import { GetUser } from '../../../shared/decorators/user.decorator';
import { CurrentUserDto } from '../../../shared/dtos/current-user.dto';
import { AddTaskServiceDto } from '../dto/add-task-service.dto';
import { UpdateTaskServiceDto } from '../dto/update-task-service.dto';
import { RequestResponseDto } from '../dto/request-response.dto';
import { UploadFileDto } from '../dto/upload-file.dto';

@ApiTags('requests')
@ApiBearerAuth()
@Controller('requests')
export class RequestController {
  constructor(private readonly requestService: RequestService) {}

  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createRequestDto: CreateRequestDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.create(currentUser, createRequestDto);
  }

  @Get()
  async findAll(
    @GetUser() currentUser: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    return this.requestService.findAllRequests(currentUser);
  }

  @Get(':uuid')
  async findOne(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ): Promise<RequestResponseDto> {
    return this.requestService.findOneByUuid(currentUser, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateRequestDto: UpdateRequestDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.update(currentUser, uuid, updateRequestDto);
  }

  @Delete(':uuid')
  async remove(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.delete(currentUser, uuid);
  }

  @Delete(':uuid/force')
  async forceDelete(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.forceDelete(currentUser, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.restore(currentUser, uuid);
  }

  @Patch(':uuid/status')
  async updateStatus(
    @Param('uuid') uuid: string,
    @Body()
    updateStatusDto: {
      status:
        | 'pending'
        | 'assigned'
        | 'in_progress'
        | 'review'
        | 'completed'
        | 'cancelled'
        | 'on_hold';
    },
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.updateStatus(uuid, updateStatusDto.status, user);
  }

  @Get('task/:taskId')
  async getRequestsByTask(
    @Param('taskId') taskId: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    if (!taskId) {
      throw new BadRequestException('Task ID is required');
    }
    return this.requestService.getRequestsByTask(taskId, user);
  }

  @Get(':uuid/people')
  async getRequestPeople(@Param('uuid') uuid: string) {
    return this.requestService.getRequestPeople(uuid);
  }

  @Post(':uuid/people/:userId')
  async addPerson(
    @Param('uuid') uuid: string,
    @Param('userId') userId: string,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.addPerson(uuid, userId, user);
  }

  @Delete(':uuid/people/:userId')
  async removePerson(
    @Param('uuid') uuid: string,
    @Param('userId') userId: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.removePerson(uuid, userId, user);
  }

  @Get(':uuid/task-services')
  async getTaskServices(@Param('uuid') uuid: string) {
    return this.requestService.getTaskServices(uuid);
  }

  @Post(':uuid/task-services')
  async addTaskService(
    @Param('uuid') uuid: string,
    @Body() addTaskServiceDto: AddTaskServiceDto,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.addTaskService(uuid, addTaskServiceDto, user);
  }

  @Put(':uuid/task-services/:index')
  async updateTaskService(
    @Param('uuid') uuid: string,
    @Param('index') index: number,
    @Body() updateTaskServiceDto: UpdateTaskServiceDto,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.updateTaskService(
      uuid,
      index,
      updateTaskServiceDto,
      user,
    );
  }

  @Delete(':uuid/task-services/:index')
  async removeTaskService(
    @Param('uuid') uuid: string,
    @Param('index') index: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.removeTaskService(uuid, index, user);
  }

  @Post(':uuid/upload-files')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFilesToRequest(
    @Param('uuid') requestUuid: string,
    @GetUser() user: CurrentUserDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() uploadFileDto?: UploadFileDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.uploadFilesToRequest(
      requestUuid,
      user,
      files,
      uploadFileDto,
    );
  }

  @Get(':uuid/files/:fileId/download')
  async downloadRequestFile(
    @Param('uuid') requestUuid: string,
    @Param('fileId') fileId: string,
    @Res() res: Response,
  ): Promise<void> {
    try {
      const fileData = await this.requestService.getRequestFile(
        requestUuid,
        fileId,
      );

      res.setHeader('Content-Type', fileData.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${fileData.originalName}"`,
      );

      res.sendFile(fileData.filePath, (err) => {
        if (err) {
          console.error('Error sending file:', err);
          if (!res.headersSent) {
            res.status(500).json({ message: 'Error downloading file' });
          }
        }
      });
    } catch (error) {
      console.error('Download error:', error);
      if (!res.headersSent) {
        res.status(error.status || 500).json({
          message: error.message || 'Internal server error',
        });
      }
    }
  }
}
