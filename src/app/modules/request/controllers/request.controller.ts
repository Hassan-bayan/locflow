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
  Req,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { Response, Request } from 'express';
import { RequestService } from '../services/request.service';
import { CreateRequestDto } from '../dto/create-request.dto';
import { UpdateRequestDto } from '../dto/update-request.dto';
import { GetUser } from '../../../shared/decorators/user.decorator';
import { CurrentUserDto } from '../../../shared/dtos/current-user.dto';
import { AddTaskServiceDto } from '../dto/add-task-service.dto';
import { UpdateTaskServiceDto } from '../dto/update-task-service.dto';
import { RequestResponseDto } from '../dto/request-response.dto';
import { UploadRequestFileDto } from '../dto/upload-request-file.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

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
    @Query() paginationDto: PaginationDto,
  ): Promise<{
    data: RequestResponseDto[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    return this.requestService.findAllRequests(currentUser, paginationDto);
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
  async getTaskServices(
    @Param('uuid') uuid: string,
    @Query() paginationDto?: PaginationDto,
  ) {
    return this.requestService.getTaskServices(uuid, paginationDto);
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

  @Post(':uuid/files')
  @ApiConsumes('multipart/form-data')
  @ApiBody({ type: UploadRequestFileDto })
  @UseInterceptors(AnyFilesInterceptor({ dest: './uploads' }))
  async uploadFiles(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
    @Body() uploadFileDto: UploadRequestFileDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ): Promise<RequestResponseDto> {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return this.requestService.uploadFilesToRequest(
      uuid,
      user,
      files,
      uploadFileDto,
      baseUrl,
    );
  }

  @Get(':uuid/files')
  async getRequestFiles(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
  ) {
    return this.requestService.getRequestFiles(uuid, user);
  }

  @Get(':uuid/files/:fileId')
  async downloadFile(
    @Param('uuid') uuid: string,
    @Param('fileId') fileId: number,
    @Res() res: Response,
  ) {
    const file = await this.requestService.getRequestFile(uuid, fileId);
    res.redirect(file.attachmentUrl);
  }

  @Delete(':uuid/files/:fileId')
  async deleteFile(
    @Param('uuid') uuid: string,
    @Param('fileId') fileId: number,
    @GetUser() user: CurrentUserDto,
  ) {
    await this.requestService.deleteRequestFile(uuid, fileId, user);
    return { message: 'File deleted successfully' };
  }
}
