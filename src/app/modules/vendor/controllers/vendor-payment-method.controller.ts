import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post } from '@nestjs/common';
import { VendorPaymentMethodService } from '../services/vendor-payment-method.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { ApiTags } from '@nestjs/swagger';
import { CreateVendorPaymentMethodDto } from '../dtos/create-vendor-payment-method.dto';

@ApiTags('vendors')
@Controller('vendor-payment-method')
export class VendorPaymentMethodController {
  constructor(
    private readonly vendorPaymentMethodService: VendorPaymentMethodService,
  ) { }

  // @Get(':vendorId/list')
  // async listVendorPaymentMethod(
  //   @GetUser() user: CurrentUserDto,
  //   @Param('vendorId', new ParseIntPipe()) vendorId: number,
  // ) {
  //   return await this.vendorPaymentMethodService.listVendorPaymentMethod(
  //     user,
  //     vendorId,
  //   );
  // }

  @Get(':vendorUUID/list')
  async listVendorPaymentMethod(
    @GetUser() user: CurrentUserDto,
    @Param('vendorUUID') vendorUUID: string,
  ) {
    return await this.vendorPaymentMethodService.findOneByVendorUuId(
      user,
      vendorUUID,
    );
  }

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createFieldDto: CreateVendorPaymentMethodDto,
  ) {
    return await this.vendorPaymentMethodService.create(user, createFieldDto);
  }

  @Delete(':uuid')
  async removeVendorPaymentMethod(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.vendorPaymentMethodService.delete(user, uuid);
  }

}
