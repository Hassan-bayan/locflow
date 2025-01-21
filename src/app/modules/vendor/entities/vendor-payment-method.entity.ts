import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { VendorEntity } from './vendor.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { PaymentMethodEntity } from '../../finance/payment-method/entities/payment-method.entity';
import { VendorPaymentEnum } from '../enums/payment.enum';

@Table({
  tableName: 'vendor_payment_methods',
  modelName: 'vendor_payment_methods',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['paymentMethodId', 'tenantId', 'vendorId'],
    },
  ],
})
export class VendorPaymentMethod extends BaseEntity {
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

  @ForeignKey(() => VendorEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  vendorId: number;

  @BelongsTo(() => VendorEntity, {
    foreignKey: 'vendorId',
    onDelete: 'CASCADE',
  })
  vendor: VendorEntity;

  @ForeignKey(() => PaymentMethodEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  paymentMethodId: number;

  @BelongsTo(() => PaymentMethodEntity, {
    foreignKey: 'paymentMethodId',
    onDelete: 'CASCADE',
  })
  paymentMethod: PaymentMethodEntity;

  @Column({
    type: DataType.JSONB,
  })
  details: object;

  @Column({
    type: DataType.ENUM(...Object.values(VendorPaymentEnum)),
    allowNull: false,
    defaultValue: VendorPaymentEnum.PENDING,
  })
  status: VendorPaymentEnum;

}
