import { Injectable } from '@nestjs/common';

import { ExchangeRateHistoryEntity } from '../entities/currency-exchange-history.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class CurrencyExchangeHistoryRepository extends BaseRepository<ExchangeRateHistoryEntity> {
  constructor(
    @InjectModel(ExchangeRateHistoryEntity)
    private readonly exchangeModel: typeof ExchangeRateHistoryEntity,
  ) {
    super(exchangeModel);
  }
}
