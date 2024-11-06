import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { FileEntity } from './file.entity';

@Table({
  tableName: 'folders',
  modelName: 'folders',
})
export class FolderEntity extends BaseEntity {
  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  name: string;

  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  slug: string;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  tenantId: number;

  @Column({
    type: DataType.TEXT,
  })
  path: string;

  @ForeignKey(() => FolderEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  parentId: number;

  @BelongsTo(() => FolderEntity, {
    foreignKey: 'parentId',
    onDelete: 'CASCADE',
  })
  parent: FolderEntity;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    onDelete: 'CASCADE',
  })
  tenant: TenantEntity;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  createdById: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'createdById',
    as: 'createdBy',
    onDelete: 'SET NULL',
  })
  createdBy: UserEntity;

  @HasMany(() => FileEntity)
  files?: FileEntity[];

  @HasMany(() => FolderEntity)
  children?: FolderEntity[];

  @Column
  referenceType: string;

  @Column
  referenceId: number;
}
