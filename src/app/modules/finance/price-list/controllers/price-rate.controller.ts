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
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CreatePriceRateDto } from '../dto/create-price-rate.dto';
import { UpdatePriceRateDto } from '../dto/update-price-rate.dto';
import { PriceRateService } from '../services/price-rate.service';

@Controller('price-rate')
export class PriceRateController {
  constructor(private readonly priceRateService: PriceRateService) {}

  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createPriceRateDto: CreatePriceRateDto,
  ) {
    return await this.priceRateService.create(currentUser, createPriceRateDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.priceRateService.findOne(user, uuid);
  }

  @Get(':priceListId')
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('priceListId') priceListId: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.priceRateService.listPriceRate(
      user,
      priceListId,
      paginationDto,
    );
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updatePriceRateDto: UpdatePriceRateDto,
  ) {
    return await this.priceRateService.update(user, uuid, updatePriceRateDto);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.priceRateService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.priceRateService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.priceRateService.forceDelete(user, uuid);
  }
}
