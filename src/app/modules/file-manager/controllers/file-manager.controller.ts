import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { FileManagerService } from '../services/file-manager.service';
import { CreateFileManagerDto } from '../dtos/create-file-manager.dto';
import { UpdateFileManagerDto } from '../dtos/update-file-manager.dto';

@Controller('file-manager')
export class FileManagerController {
  constructor(private readonly fileManagerService: FileManagerService) {}

  // @Post()
  // create(@Body() createFileManagerDto: CreateFileManagerDto) {
  //   return this.fileManagerService.createFolder(createFileManagerDto);
  // }

  // @Get()
  // findAll() {
  //   return this.fileManagerService.findAll();
  // }

  // @Get(':id')
  // findOne(@Param('id') id: string) {
  //   return this.fileManagerService.findOne(+id);
  // }

  // @Patch(':id')
  // update(@Param('id') id: string, @Body() updateFileManagerDto: UpdateFileManagerDto) {
  //   return this.fileManagerService.update(+id, updateFileManagerDto);
  // }

  // @Delete(':id')
  // remove(@Param('id') id: string) {
  //   return this.fileManagerService.remove(+id);
  // }
}
