import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { PaymentMethodEntity } from '../entities/payment-method.entity';
import { InjectModel } from '@nestjs/sequelize';

export class PaymentMethodRepository extends BaseRepository<PaymentMethodEntity> {
  constructor(
    @InjectModel(PaymentMethodEntity)
    private readonly paymentMethodModel: typeof PaymentMethodEntity,
  ) {
    super(paymentMethodModel);
  }
}
