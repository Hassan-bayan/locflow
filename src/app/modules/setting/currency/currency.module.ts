import { Module } from '@nestjs/common';
import { CurrencyService } from './currency.service';
import { CurrencyController } from './currency.controller';
import { CurrencyRepository } from './repositories/currency.repository';
import { CurrencyExchangeHistoryRepository } from './repositories/currency-exchange-history.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { CurrencyEntity } from './entities/currency.entity';
import { ExchangeRateHistoryEntity } from './entities/currency-exchange-history.entity';

@Module({
  imports: [
    SequelizeModule.forFeature([CurrencyEntity, ExchangeRateHistoryEntity]),
  ],
  controllers: [CurrencyController],
  providers: [
    CurrencyRepository,
    CurrencyExchangeHistoryRepository,
    CurrencyService,
  ],
  exports: [CurrencyService, CurrencyRepository],
})
export class CurrencyModule {}
