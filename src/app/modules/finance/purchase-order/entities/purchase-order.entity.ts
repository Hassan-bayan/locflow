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
  BelongsToMany,
} from 'sequelize-typescript';
import { ClientOfficeEntity } from '../../../../../app/modules/client/entities/client-office.entity';
import { CurrencyEntity } from '../../../../../app/modules/setting/currency/entities/currency.entity';
import { TenantEntity } from '../../../../../app/modules/tenant/entities/tenant.entity';
import { BaseEntity } from '../../../../../app/shared/classes/base-entity';
import { JobEntity } from '../../../../../app/modules/project/entities/job.entity';
import { PurchaseOrderJobEntity } from './purchase-order-job.entity';
import { UserEntity } from '../../../../../app/modules/user/entities/user.entity';

export enum PurchaseStatusEnum {
  NOTCLOSED = 'NotClosed',
  CLOSED = 'Closed',
}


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

  @AllowNull(true)
  @Column(DataType.STRING)
  referenceLink: string;

  @Column({
    type: DataType.ENUM(...Object.values(PurchaseStatusEnum)),
    defaultValue: PurchaseStatusEnum.NOTCLOSED,
  })
  status: PurchaseStatusEnum;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  createdById: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'createdById',
    as: 'createdBy',
    onDelete: 'SET NULL',
  })
  createdBy: UserEntity;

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

  @BelongsToMany(() => JobEntity, () => PurchaseOrderJobEntity)
  jobs: JobEntity[];
}
