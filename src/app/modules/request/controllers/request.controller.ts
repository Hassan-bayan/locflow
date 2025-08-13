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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiParam,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Create a new request' })
  @ApiCreatedResponse({
    description: 'Request created successfully',
    type: RequestResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid request data' })
  @ApiNotFoundResponse({ description: 'Task or client not found' })
  @ApiBody({ type: CreateRequestDto })
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createRequestDto: CreateRequestDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.create(currentUser, createRequestDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all requests for the current tenant' })
  @ApiOkResponse({
    description: 'Requests retrieved successfully',
    type: [RequestResponseDto],
  })
  async findAll(
    @GetUser() currentUser: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    return this.requestService.findAllRequests(currentUser);
  }

  @Get(':uuid')
  @ApiOperation({ summary: 'Get a specific request by UUID' })
  @ApiOkResponse({
    description: 'Request retrieved successfully',
    type: RequestResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
  async findOne(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ): Promise<RequestResponseDto> {
    return this.requestService.findOneByUuid(currentUser, uuid);
  }

  @Put(':uuid')
  @ApiOperation({ summary: 'Update a request' })
  @ApiOkResponse({
    description: 'Request updated successfully',
    type: RequestResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @ApiBody({ type: UpdateRequestDto })
  async update(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateRequestDto: UpdateRequestDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.update(currentUser, uuid, updateRequestDto);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete a request (soft delete)' })
  @ApiOkResponse({ description: 'Request deleted successfully' })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
  async remove(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.delete(currentUser, uuid);
  }

  @Delete(':uuid/force')
  @ApiOperation({ summary: 'Force delete a request (permanent delete)' })
  @ApiOkResponse({ description: 'Request permanently deleted successfully' })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
  async forceDelete(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.forceDelete(currentUser, uuid);
  }

  @Put(':uuid/restore')
  @ApiOperation({ summary: 'Restore a deleted request' })
  @ApiOkResponse({ description: 'Request restored successfully' })
  @ApiNotFoundResponse({ description: 'Request not found' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
  async restore(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.requestService.restore(currentUser, uuid);
  }

  @Patch(':uuid/status')
  @ApiOperation({ summary: 'Update request status' })
  @ApiResponse({
    status: 200,
    description: 'Request status updated successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Request not found' })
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
  @ApiOperation({ summary: 'Get all requests for a specific task' })
  @ApiResponse({
    status: 200,
    description: 'Task requests retrieved successfully',
    type: [RequestResponseDto],
  })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getRequestsByTask(
    @Param('taskId') taskId: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto[]> {
    return this.requestService.getRequestsByTask(taskId, user);
  }

  @Get(':uuid/people')
  @ApiOperation({ summary: 'Get all people assigned to a specific request' })
  @ApiResponse({
    status: 200,
    description: 'Request people retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async getRequestPeople(@Param('uuid') uuid: string) {
    return this.requestService.getRequestPeople(uuid);
  }

  @Post(':uuid/people/:userId')
  @ApiOperation({ summary: 'Add a person to a request' })
  @ApiResponse({
    status: 201,
    description: 'Person added successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Request or user not found' })
  @ApiResponse({ status: 400, description: 'User already assigned to request' })
  async addPerson(
    @Param('uuid') uuid: string,
    @Param('userId') userId: string,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.addPerson(uuid, userId, user);
  }

  @Delete(':uuid/people/:userId')
  @ApiOperation({ summary: 'Remove a person from a request' })
  @ApiResponse({
    status: 200,
    description: 'Person removed successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Request or user not found' })
  async removePerson(
    @Param('uuid') uuid: string,
    @Param('userId') userId: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.removePerson(uuid, userId, user);
  }

  @Get(':uuid/task-services')
  @ApiOperation({ summary: 'Get all task services for a specific request' })
  @ApiResponse({
    status: 200,
    description: 'Task services retrieved successfully',
  })
  @ApiResponse({ status: 404, description: 'Request not found' })
  async getTaskServices(@Param('uuid') uuid: string) {
    return this.requestService.getTaskServices(uuid);
  }

  @Post(':uuid/task-services')
  @ApiOperation({ summary: 'Add a new task service to a request' })
  @ApiResponse({
    status: 201,
    description: 'Task service added successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Request not found' })
  @ApiResponse({ status: 400, description: 'Invalid task service data' })
  async addTaskService(
    @Param('uuid') uuid: string,
    @Body() addTaskServiceDto: AddTaskServiceDto,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.addTaskService(uuid, addTaskServiceDto, user);
  }

  @Put(':uuid/task-services/:index')
  @ApiOperation({ summary: 'Update a specific task service in a request' })
  @ApiResponse({
    status: 200,
    description: 'Task service updated successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Request or task service not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid task service index or data',
  })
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
  @ApiOperation({ summary: 'Remove a specific task service from a request' })
  @ApiResponse({
    status: 200,
    description: 'Task service removed successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Request or task service not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid task service index',
  })
  async removeTaskService(
    @Param('uuid') uuid: string,
    @Param('index') index: number,
    @GetUser() user: CurrentUserDto,
  ): Promise<RequestResponseDto> {
    return this.requestService.removeTaskService(uuid, index, user);
  }

  @Post(':uuid/upload-files')
  @ApiOperation({ summary: 'Upload files directly to request' })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: 201,
    description: 'Files uploaded successfully',
    type: RequestResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Request not found' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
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
  @ApiOperation({ summary: 'Download a file attachment from a request' })
  @ApiParam({ name: 'uuid', description: 'Request UUID' })
  @ApiParam({ name: 'fileId', description: 'File ID' })
  @ApiResponse({
    status: 200,
    description: 'File downloaded successfully',
  })
  @ApiNotFoundResponse({ description: 'Request or file not found' })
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
