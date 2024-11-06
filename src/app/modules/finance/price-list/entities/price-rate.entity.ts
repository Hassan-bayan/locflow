import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { PriceListEntity } from './price-list.entity';
import { LanguageEntity } from 'src/app/modules/setting/language/entities/language.entity';
import { ServiceEntity } from 'src/app/modules/setting/service/entities/service.entity';
import { CalculationUnitEntity } from 'src/app/modules/setting/calculation-unit/entities/calculation-unit.entity';
import { LookupEntity } from 'src/app/modules/setting/lookup/entities/lookup.entity';
import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';

@Table({
  tableName: 'price_rates',
  modelName: 'price_rates',
})
export class PriceRateEntity extends BaseEntity {
  @ForeignKey(() => PriceListEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  priceListId: number;

  @BelongsTo(() => PriceListEntity, {
    foreignKey: 'priceListId',
    onDelete: 'CASCADE',
  })
  priceList: PriceListEntity;

  @Column({
    allowNull: false,
    type: DataType.DECIMAL,
  })
  unitPrice: string;

  @ForeignKey(() => CalculationUnitEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  workUnitId: number;

  @BelongsTo(() => CalculationUnitEntity, {
    foreignKey: 'workUnitId',
    onDelete: 'CASCADE',
  })
  workUnit: CalculationUnitEntity;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  sourceLanguageId: number;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'sourceLanguageId',
    onDelete: 'CASCADE',
  })
  sourceLanguage: LanguageEntity;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  targetLanguageId: number;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'targetLanguageId',
    onDelete: 'CASCADE',
  })
  targetLanguage: LanguageEntity;

  @ForeignKey(() => ServiceEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  serviceId: number;

  @BelongsTo(() => ServiceEntity, {
    foreignKey: 'serviceId',
    onDelete: 'CASCADE',
  })
  service: ServiceEntity;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  specializationId?: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'specializationId',
    constraints: false,
    as: 'specialization',
    onDelete: 'SET NULL',
  })
  specialization?: LookupEntity;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  accountId?: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'accountId',
    constraints: false,
    as: 'accounts',
    onDelete: 'SET NULL',
  })
  account?: LookupEntity;
}
