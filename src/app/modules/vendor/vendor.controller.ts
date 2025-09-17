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
import { VendorService } from './vendor.service';
import { CreateVendorDto } from './dtos/create-vendor.dto';
import { UpdateVendorDto } from './dtos/update-vendor.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('vendors')
@Controller('vendors')
export class VendorController {
  constructor(private readonly vendorService: VendorService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createVendorDto: CreateVendorDto,
  ) {
    return await this.vendorService.create(user, createVendorDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.vendorService.findAll(user, paginationDto);
  }

  @Get('positions')
  async getPositions(@GetUser('tenantId') user: CurrentUserDto) {
    return await this.vendorService.getPositions(user);
  }

  // @Get(':uuid')
  // async findOne(
  //   @GetUser('tenantId') user: CurrentUserDto,
  //   @Param('uuid') uuid: string,
  // ) {
  //   return await this.vendorService.findOneByUuId(user, uuid);
  // }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.vendorService.findVendorByUuId(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateVendorDto: UpdateVendorDto,
  ) {
    return await this.vendorService.update(user, uuid, updateVendorDto);
  }

  @Get(':vendorUuid/price-list')
  async getListPriceList(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('vendorUuid') vendorUuid: string,
  ) {
    return await this.vendorService.getListPriceList(user, vendorUuid);
  }

  @Delete(':uuid')
  async remove(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.vendorService.delete(user, uuid);
  }
}
