import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import { BaseEntity } from 'src/app/shared/classes/base-entity';

@Table({
  tableName: 'payment_methods',
  modelName: 'payment_methods',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'tenantId'],
    },
  ],
})
export class PaymentMethodEntity extends BaseEntity {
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

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  active: boolean;
}
