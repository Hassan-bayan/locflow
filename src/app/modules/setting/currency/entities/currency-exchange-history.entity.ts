import { CurrencyEntity } from './currency.entity';
import {
  AutoIncrement,
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  ForeignKey,
  Model,
  PrimaryKey,
  Sequelize,
  Table,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({
  tableName: 'currencies_exchange_rate_history',
  modelName: 'currencies_exchange_rate_history',
  indexes: [
    {
      fields: ['currencyId'],
    },
  ],
})
export class ExchangeRateHistoryEntity extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.BIGINT)
  id: number;

  @ForeignKey(() => CurrencyEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  currencyId: number;

  @BelongsTo(() => CurrencyEntity, {
    foreignKey: 'currencyId',
    onDelete: 'CASCADE',
  })
  currency: CurrencyEntity;

  @Column({
    type: DataType.DECIMAL,
    allowNull: false,
  })
  exchangeRate: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  from: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  to: Date;

  @Column({
    allowNull: true,
  })
  orignDetails: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  publicationDate: Date;

  @UpdatedAt
  @Column({
    defaultValue: Sequelize.literal('now()'),
  })
  lastModification: Date;

  @CreatedAt
  @Column({
    defaultValue: Sequelize.literal('now()'),
  })
  createdAt: Date;
}
