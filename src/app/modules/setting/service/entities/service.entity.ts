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
  tableName: 'services',
  modelName: 'services',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'tenantId'],
    },
    {
      fields: ['tenantId'],
    },
  ],
})
export class ServiceEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  tenantId: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    keyType: DataType.BIGINT,
  })
  tenant: TenantEntity;

  @Column({
    defaultValue: false,
  })
  default: boolean;
}
