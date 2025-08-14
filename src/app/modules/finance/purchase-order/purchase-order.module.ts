import { Module } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-order.service';
import { PurchaseOrderController } from './purchase-order.controller';
import { PurchaseOrder } from './entities/purchase-order.entity';
import { SequelizeModule } from '@nestjs/sequelize';
import { PurchaseOrderRepository } from './repositories/payment-method.repository';
import { PurchaseOrderJobEntity } from './entities/purchase-order-job.entity';

@Module({
  imports: [
      SequelizeModule.forFeature([
        PurchaseOrder, PurchaseOrderJobEntity
      ]),

    ],
  controllers: [PurchaseOrderController],
  providers: [PurchaseOrderService, PurchaseOrderRepository],
})
export class PurchaseOrderModule {}
