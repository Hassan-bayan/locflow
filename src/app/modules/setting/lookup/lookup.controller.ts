import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { LookupService } from './lookup.service';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { LookupPaginationDto } from './dto/lookup-pagination.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@Controller('lookups')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createLookupDto: CreateLookupDto,
  ) {
    return await this.lookupService.create(user, createLookupDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: LookupPaginationDto,
  ) {
    return await this.lookupService.findAll(user, paginationDto);
  }

  @Get('countries')
  async getCountries() {
    return await this.lookupService.getCountries();
  }

  @Get('list')
  async getlistLookups(@GetUser('tenantId') user: CurrentUserDto) {
    return await this.lookupService.getlistLookups(user);
  }

  @Get(':id')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
  ) {
    return await this.lookupService.findOne(user, id);
  }

  @Put(':id')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
    @Body() updateLookupDto: UpdateLookupDto,
  ) {
    return await this.lookupService.update(user, id, updateLookupDto);
  }

  @Delete(':id')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
  ) {
    return await this.lookupService.delete(user, id);
  }

  @Put(':id/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
  ) {
    const res = await this.lookupService.restore(user, id);
    return res;
  }

  @Delete(':id/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
  ) {
    await this.lookupService.forceDelete(user, id);
  }
}
