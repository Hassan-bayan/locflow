import { Module } from '@nestjs/common';
import { PaymentMethodService } from './payment-method.service';
import { PaymentMethodController } from './payment-method.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { PaymentMethodEntity } from './entities/payment-method.entity';
import { PaymentMethodRepository } from './repositories/payment-method.repository';

@Module({
  imports: [SequelizeModule.forFeature([PaymentMethodEntity])],
  controllers: [PaymentMethodController],
  providers: [PaymentMethodService, PaymentMethodRepository],
  exports: [PaymentMethodService, PaymentMethodRepository],
})
export class PaymentMethodModule {}
