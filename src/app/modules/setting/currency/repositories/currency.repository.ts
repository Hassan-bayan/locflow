import { Injectable } from '@nestjs/common';
import { CurrencyEntity } from '../entities/currency.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class CurrencyRepository extends BaseRepository<CurrencyEntity> {
  constructor(
    @InjectModel(CurrencyEntity)
    private readonly currencyModel: typeof CurrencyEntity,
  ) {
    super(currencyModel);
  }
}
