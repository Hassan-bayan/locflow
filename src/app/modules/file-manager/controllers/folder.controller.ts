import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { FolderService } from '../services/folder.service';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateFolderDto } from '../dtos/create-folder.dto';

@Controller('folder')
export class FolderController {
  constructor(private readonly folderService: FolderService) {}

  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createFolderDto: CreateFolderDto,
  ) {
    return await this.folderService.createFolder(user, createFolderDto);
  }

  @Get(':uuid/tree')
  async findFolderTreeByUuid(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.folderService.findFolderTreeByUuid(user, uuid);
  }

  @Post('uploadTracking')
  async uploadingFile() {
    return "File Upload successfully"
  }

}
