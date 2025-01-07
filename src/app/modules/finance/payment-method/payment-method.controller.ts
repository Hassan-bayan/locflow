import { CurrentUserDto } from './../../../shared/dtos/current-user.dto';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  Query,
} from '@nestjs/common';
import { PaymentMethodService } from './payment-method.service';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment-method.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { ApiTags } from '@nestjs/swagger';


 @ApiTags('payment-method')
@Controller('payment-method')
export class PaymentMethodController {
  constructor(private readonly paymentMethodService: PaymentMethodService) {}

  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createPaymentMethodDto: CreatePaymentMethodDto,
  ) {
    return await this.paymentMethodService.create(user, createPaymentMethodDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.paymentMethodService.findAll(user, paginationDto);
  }

  @Get(':uuid')
  async findOneByUuid(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.paymentMethodService.findOneByUuid(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updatePaymentMethodDto: UpdatePaymentMethodDto,
  ) {
    return await this.paymentMethodService.update(
      user,
      uuid,
      updatePaymentMethodDto,
    );
  }
}
