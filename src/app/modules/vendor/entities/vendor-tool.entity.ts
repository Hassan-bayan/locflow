import {
  Table,
  Column,
  ForeignKey,
  BelongsTo,
  DataType,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { VendorEntity } from './vendor.entity';
import { LookupEntity } from 'src/app/modules/setting/lookup/entities/lookup.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';

@Table({
  tableName: 'vendor_tools',
  modelName: 'vendor_tools',
  indexes: [{ fields: ['vendorId', 'toolId', 'tenantId'], type: 'UNIQUE' }],
})
export class VendorToolEntity extends BaseEntity {
  @ForeignKey(() => VendorEntity)
  @Column({
    allowNull: false,
  })
  vendorId: number;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: false,
  })
  toolId: number;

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

  @BelongsTo(() => VendorEntity, { foreignKey: 'vendorId' })
  vendor: VendorEntity;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'toolId',
    constraints: false,
    as: 'tool',
  })
  tool: LookupEntity;
}
