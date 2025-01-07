import { PartialType } from '@nestjs/mapped-types';
import { CreateVendorPaymentMethodDto } from './create-vendor-payment-method.dto';

export class UpdateVendorPaymentMethodDto extends PartialType(
  CreateVendorPaymentMethodDto,
) {}
