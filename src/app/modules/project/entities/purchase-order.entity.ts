import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  AutoIncrement,
  AllowNull,
  Default,
  Unique,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
import { ClientOfficeEntity } from '../../client/entities/client-office.entity';

@Table({
  tableName: 'purchase_orders',
  modelName: 'purchase_orders',
})

export class PurchaseOrder extends BaseEntity {

  @AllowNull(false)
  @Column(DataType.STRING)
  code: string;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  totalPrice: number;

  @AllowNull(false)
  @Column(DataType.STRING)
  attachmentUrl: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  referenceLink: string;

  @AllowNull(false)
  @ForeignKey(() => CurrencyEntity)
  @Column(DataType.BIGINT)
  currencyId: number;

  @BelongsTo(() => CurrencyEntity)
  currency: CurrencyEntity;

  @AllowNull(false)
  @ForeignKey(() => ClientOfficeEntity)
  @Column(DataType.BIGINT)
  clientOfficeId: number;

  @BelongsTo(() => ClientOfficeEntity)
  clientOffice: ClientOfficeEntity;

  @AllowNull(false)
  @ForeignKey(() => TenantEntity)
  @Column(DataType.BIGINT)
  tenantId: number;

  @BelongsTo(() => TenantEntity)
  tenant: TenantEntity;
}
