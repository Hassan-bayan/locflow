import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  Column,
  DataType,
  Table,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { JournalEntryEntity } from './journal-entry.entity';
import { AccountEntity } from './account.entity';

@Table({
  tableName: 'journal_entry_lines',
  modelName: 'journal_entry_lines',
})
export class JournalEntryLinesEntity extends BaseEntity {
  @ForeignKey(() => JournalEntryEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  journalEntryId: number;

  @BelongsTo(() => JournalEntryEntity, {
    foreignKey: 'journalEntryId',
    onDelete: 'CASCADE',
  })
  journalEntry: JournalEntryEntity;

  @ForeignKey(() => AccountEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  accountId: number;

  @BelongsTo(() => AccountEntity, {
    foreignKey: 'accountId',
    onDelete: 'CASCADE',
  })
  account: AccountEntity;

  @Column({
    allowNull: true,
    type: DataType.TEXT,
  })
  comment: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  })
  debit: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  })
  credit: string;
}
