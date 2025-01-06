import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { VendorPaymentMethod } from './../entities/vendor-payment-method.entity';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class VendorPaymentMethodRepository extends BaseRepository<VendorPaymentMethod> {
  constructor(
    @InjectModel(VendorPaymentMethod)
    private readonly vendorPaymentMethodModel: typeof VendorPaymentMethod,
  ) {
    super(vendorPaymentMethodModel);
  }
}
