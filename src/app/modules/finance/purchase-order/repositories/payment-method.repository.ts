import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { PurchaseOrder } from '../entities/purchase-order.entity';

export class PurchaseOrderRepository extends BaseRepository<PurchaseOrder> {
  constructor(
    @InjectModel(PurchaseOrder)
    private readonly paymentMethodModel: typeof PurchaseOrder,
  ) {
    super(paymentMethodModel);
  }
}
