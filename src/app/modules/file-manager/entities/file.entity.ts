import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { FolderEntity } from './folder.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';

@Table({
  tableName: 'files',
  modelName: 'files',
})
export class FileEntity extends BaseEntity {
  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  name: string;

  @Column({
    allowNull: false,
    type: DataType.FLOAT,
  })
  size: number;

  @Column
  mimeType: string;

  @ForeignKey(() => FolderEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  folderId: number;

  @BelongsTo(() => FolderEntity, {
    foreignKey: 'folderId',
    onDelete: 'CASCADE',
  })
  folder: FolderEntity;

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

  @Column({
    allowNull: true,
    type: DataType.JSONB,
  })
  meta: object;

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
}
