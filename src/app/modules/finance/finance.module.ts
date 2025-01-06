import { Module } from '@nestjs/common';
import { PriceListModule } from './price-list/price-list.module';
import { AccountingModule } from './accounting/accounting.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';

@Module({
  imports: [AccountingModule, PriceListModule, PaymentMethodModule],
})
export class FinanceModule {}
