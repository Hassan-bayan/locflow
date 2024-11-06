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
import { QuotationService } from '../services/quotation.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateQuotationDto } from '../dtos/create-quotation.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { UpdateQuotationDto } from '../dtos/update-quotation.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Controller('quotations')
export class QuotationController {
  constructor(private readonly quotationService: QuotationService) {}

  @Get()
  async findAll(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.quotationService.findAll(currentUser, paginationDto);
  }

  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createQuotationDto: CreateQuotationDto,
  ) {
    return await this.quotationService.create(currentUser, createQuotationDto);
  }

  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateQuotationDto: UpdateQuotationDto,
  ) {
    return await this.quotationService.update(user, uuid, updateQuotationDto);
  }

  @Get(':uuid')
  async findOne(@GetUser() user: CurrentUserDto, @Param('uuid') uuid: string) {
    return await this.quotationService.findOneByUuid(user, uuid);
  }

  @Put(':uuid/convert-project')
  async covertToProject(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.quotationService.createProject(user, uuid);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.quotationService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.quotationService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.quotationService.forceDelete(user, uuid);
  }
}
