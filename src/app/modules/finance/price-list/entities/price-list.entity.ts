import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { TenantEntity } from '../../../../../app/modules/tenant/entities/tenant.entity';
import { CurrencyEntity } from '../../../../../app/modules/setting/currency/entities/currency.entity';
import { UserEntity } from '../../../../../app/modules/user/entities/user.entity';
import { PriceRateEntity } from './price-rate.entity';

@Table({
  tableName: 'price_lists',
  modelName: 'price_lists',
  indexes: [
    {
      name: 'idx_price_list_name',
      fields: ['name', 'priceListableId', 'priceListableType', 'tenantId'],
    },
    {
      name: 'idx_price_list_currency',
      fields: [
        'currencyId',
        'priceListableId',
        'priceListableType',
        'tenantId',
      ],
    },
  ],
})
export class PriceListEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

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
    defaultValue: true,
  })
  active: boolean;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  createdById: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'createdById',
    as: 'createdBy',
    onDelete: 'SET NULL',
  })
  createdBy: UserEntity;

  @HasMany(() => PriceRateEntity)
  priceRate: PriceRateEntity[];

  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  priceListableId: number;

  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  priceListableType: string;
}
