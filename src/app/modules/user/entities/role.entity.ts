import { PermissionEntity } from './permission.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';

@Table({
  tableName: 'roles',
  modelName: 'roles',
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
export class RoleEntity extends BaseEntity {
  @Column({ allowNull: false })
  name: string;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  tenantId?: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    keyType: DataType.BIGINT,
    onDelete: 'CASCADE',
  })
  tenant?: TenantEntity;

  @BelongsToMany(
    () => PermissionEntity,
    'roles_permissions',
    'roleId',
    'permissionId',
  )
  permissions?: PermissionEntity[];
}
