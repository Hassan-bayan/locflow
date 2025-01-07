import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { VendorPaymentMethodService } from '../services/vendor-payment-method.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';

@Controller('vendor-payment-method')
export class VendorPaymentMethodController {
  constructor(
    private readonly vendorPaymentMethodService: VendorPaymentMethodService,
  ) {}

  @Get(':vendorId/list')
  async listVendorPaymentMethod(
    @GetUser() user: CurrentUserDto,
    @Param('vendorId', new ParseIntPipe()) vendorId: number,
  ) {
    return await this.vendorPaymentMethodService.listVendorPaymentMethod(
      user,
      vendorId,
    );
  }
}
