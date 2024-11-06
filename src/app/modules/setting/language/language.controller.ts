import { CreateLanguageDto } from './dto/create-language.dto';
import { LanguageService } from './language.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@ApiTags('languages')
@Controller('languages')
export class LanguageController {
  constructor(private readonly languageService: LanguageService) {}

  @Get()
  async findAll(
    @GetUser() currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    const res = await this.languageService.findAll(currentUser, paginationDto);
    return res;
  }

  @Get('dropdown')
  async listDropDown(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.languageService.getListDropDown(user, paginationDto);
  }

  @Get(':id')
  async findOne(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: number,
  ) {
    const res = await this.languageService.findOneById(currentUser, id);
    return res;
  }

  @Post()
  async create(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Body() createLanguageDto: CreateLanguageDto,
  ) {
    const res = await this.languageService.create(
      currentUser,
      createLanguageDto,
    );
    return res;
  }

  @Put(':id')
  async update(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: string,
    @Body() createLanguageDto: CreateLanguageDto,
  ) {
    const res = await this.languageService.update(
      currentUser,
      id,
      createLanguageDto,
    );
    return res;
  }

  @Put(':id/restore')
  async restore(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: string,
  ) {
    const res = await this.languageService.restore(currentUser, id);
    return res;
  }

  @Delete(':id')
  async delete(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: string,
  ) {
    await this.languageService.delete(currentUser, id);
  }

  @Delete(':id/force-delete')
  async forceDelete(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: string,
  ) {
    await this.languageService.forceDelete(currentUser, id);
  }
}
