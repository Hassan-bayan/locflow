import { Module } from '@nestjs/common';
import { CurrencyService } from './currency.service';
import { CurrencyController } from './currency.controller';
import { CurrencyRepository } from './repositories/currency.repository';
import { CurrencyExchangeHistoryRepository } from './repositories/currency-exchange-history.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { CurrencyEntity } from './entities/currency.entity';
import { ExchangeRateHistoryEntity } from './entities/currency-exchange-history.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { CurrencyExchangeService } from './currency-exchange.service';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [
    SequelizeModule.forFeature([CurrencyEntity, ExchangeRateHistoryEntity]),
    ScheduleModule.forRoot(),
     HttpModule,
  ],
  controllers: [CurrencyController],
  providers: [
    CurrencyRepository,
    CurrencyExchangeHistoryRepository,
    CurrencyService,
    CurrencyExchangeService
  ],
  exports: [CurrencyService, CurrencyRepository],
})
export class CurrencyModule {}
