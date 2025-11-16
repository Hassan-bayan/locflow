import { forwardRef, Module } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-order.service';
import { PurchaseOrderController } from './purchase-order.controller';
import { PurchaseOrder } from './entities/purchase-order.entity';
import { SequelizeModule } from '@nestjs/sequelize';
import { PurchaseOrderRepository } from './repositories/payment-method.repository';
import { PurchaseOrderJobEntity } from './entities/purchase-order-job.entity';
import { ProjectModule } from '../../project/project.module';

@Module({
  imports: [
      SequelizeModule.forFeature([
        PurchaseOrder, PurchaseOrderJobEntity
      ]),
    forwardRef(() => ProjectModule), // ✅ allows JobService injection
    ],
  controllers: [PurchaseOrderController],
  providers: [PurchaseOrderService, PurchaseOrderRepository],
    exports: [PurchaseOrderService],
})
export class PurchaseOrderModule {}
