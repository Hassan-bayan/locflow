import { Module } from '@nestjs/common';
import { PriceListModule } from './price-list/price-list.module';
import { AccountingModule } from './accounting/accounting.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';
import { PurchaseOrderModule } from './purchase-order/purchase-order.module';

@Module({
  imports: [AccountingModule, PriceListModule, PaymentMethodModule, PurchaseOrderModule],
})
export class FinanceModule {}
