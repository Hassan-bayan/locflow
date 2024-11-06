import { Module } from '@nestjs/common';
import { PriceListModule } from './price-list/price-list.module';
import { AccountingModule } from './accounting/accounting.module';

@Module({
  imports: [AccountingModule, PriceListModule],
})
export class FinanceModule {}
