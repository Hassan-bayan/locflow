import { ExchangeRateHistoryEntity } from './currency-exchange-history.entity';
import {
  Column,
  DataType,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../../app/shared/classes/base-entity';

@Table({
  tableName: 'currencies',
  modelName: 'currencies',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'tenantId'],
    },
    {
      type: 'UNIQUE',
      fields: ['symbol', 'tenantId'],
    },
    {
      type: 'UNIQUE',
      fields: ['ISOCode', 'tenantId'],
    },
  ],
})
export class CurrencyEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: false,
  })
  symbol: string;

  @Column({
    allowNull: false,
  })
  ISOCode: string;

  @Column({
    type: DataType.DECIMAL,
    defaultValue: '1.000',
    allowNull: false,
  })
  exchangeRate: number;

  @HasMany(() => ExchangeRateHistoryEntity)
  exchangeRateHistory: ExchangeRateHistoryEntity[];

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: false,
  })
  default: boolean;
}
