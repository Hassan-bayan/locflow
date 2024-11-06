import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  Column,
  DataType,
  Table,
  BelongsTo,
  ForeignKey,
  HasMany,
} from 'sequelize-typescript';
import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import { JournalEntryLinesEntity } from './journal-entry-lines.entity';
import { UserEntity } from 'src/app/modules/user/entities/user.entity';

@Table({
  tableName: 'journal_entries',
  modelName: 'journal_entries',
  indexes: [
    {
      fields: ['referenceNumber', 'tenantId'],
    },
  ],
})
export class JournalEntryEntity extends BaseEntity {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  referenceNumber: string;

  @Column({
    allowNull: true,
    type: DataType.TEXT,
  })
  description: string;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  date: Date;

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

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  updatedById?: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'updatedById',
    as: 'updatedBy',
    onDelete: 'SET NULL',
  })
  updatedBy?: UserEntity;

  @HasMany(() => JournalEntryLinesEntity)
  journalEntryLines: JournalEntryLinesEntity[];
}
