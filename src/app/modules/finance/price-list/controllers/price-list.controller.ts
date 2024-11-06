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
import { PriceListService } from '../services/price-list.service';
import { CreatePriceListDto } from '../dto/create-price-list.dto';
import { UpdatePriceListDto } from '../dto/update-price-list.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { FindPriceListByDto } from '../dto/find-price-list-by.dto';

@Controller('price-list')
export class PriceListController {
  constructor(private readonly priceListService: PriceListService) {}

  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createPriceListDto: CreatePriceListDto,
  ) {
    return await this.priceListService.create(currentUser, createPriceListDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.priceListService.findAll(user, paginationDto);
  }

  @Get('/filter')
  async findPriceListBy(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() findPriceListByDto: FindPriceListByDto,
  ) {
    return await this.priceListService.findPriceListBy(
      user,
      findPriceListByDto,
    );
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.priceListService.findOne(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updatePriceListDto: UpdatePriceListDto,
  ) {
    return await this.priceListService.update(user, uuid, updatePriceListDto);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.priceListService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.priceListService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.priceListService.forceDelete(user, uuid);
  }
}
