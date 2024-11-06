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
  tableName: 'account_types',
  modelName: 'account_types',
  indexes: [
    {
      fields: ['name', 'tenantId'],
    },
  ],
})
export class AccountTypeEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: true,
  })
  localName: string;

  @ForeignKey(() => AccountTypeEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  parentId: number;

  @BelongsTo(() => AccountTypeEntity, {
    foreignKey: 'parentId',
    onDelete: 'CASCADE',
  })
  parent: AccountTypeEntity;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  tenantId: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    onDelete: 'CASCADE',
  })
  tenant: TenantEntity;
}
