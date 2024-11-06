import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import { ExchangeRateHistoryEntity } from './currency-exchange-history.entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';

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
    {
      fields: ['tenantId'],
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

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  tenantId: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    onDelete: 'CASCADE',
  })
  tenant: TenantEntity;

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
