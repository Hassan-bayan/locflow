import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Res,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileService } from '../services/file.service';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { UploadFileFromUrl } from '../dtos/upload-file-url.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';

@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('url-upload')
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() uploadFileFromUrl: UploadFileFromUrl,
  ) {
    return await this.fileService.uploadFilefromUrl(user, uploadFileFromUrl);
  }

  @Post(':folderId')
  @UseInterceptors(FilesInterceptor('files', 10))
  async uploadFiles(
    @GetUser() user: CurrentUserDto,
    @Param('folderId') folderId: number,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return await this.fileService.uploadFiles(user, files, folderId);
  }

  @Get(':uuid/stream')
  async downloadFileStream(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Res() res: Response,
  ) {
    await this.fileService.downloadFileStream(uuid, res);
  }

  @Get(':uuid')
  async downloadFile(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Res() res: Response,
  ) {
    await this.fileService.downloadFile(uuid, res);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.fileService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.fileService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.fileService.forceDelete(user, uuid);
  }
}
