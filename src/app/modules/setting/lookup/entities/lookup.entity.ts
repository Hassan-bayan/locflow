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
  tableName: 'lookups',
  modelName: 'lookups',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'lookupType', 'tenantId'],
    },
    {
      fields: ['tenantId'],
    },
  ],
})
export class LookupEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column
  lookupType: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: false,
  })
  default: boolean;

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
}
