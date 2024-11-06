import {
  Column,
  DataType,
  ForeignKey,
  Table,
  BelongsTo,
} from 'sequelize-typescript';
import { TransactionTypeEnum } from '../enums/transaction-type.enum';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { AccountEntity } from './account.entity';
import { JournalEntryEntity } from './journal-entry.entity';

@Table({
  tableName: 'transactions',
  modelName: 'transactions',
  indexes: [
    {
      fields: ['type'],
    },
    {
      fields: ['referenceNumber'],
    },
  ],
})
export class TransactionEntity extends BaseEntity {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  referenceNumber: string;

  @ForeignKey(() => AccountEntity)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  accountId: number;

  @ForeignKey(() => JournalEntryEntity)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  journalEntryId: number;

  @Column({
    type: DataType.ENUM(...Object.values(TransactionTypeEnum)),
    allowNull: false,
  })
  type: TransactionTypeEnum;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
  })
  amount: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    defaultValue: 'Pending',
  })
  status: string;

  // Relations
  @BelongsTo(() => AccountEntity, {
    foreignKey: 'accountId',
    onDelete: 'CASCADE',
  })
  account: AccountEntity;

  @BelongsTo(() => JournalEntryEntity, {
    foreignKey: 'journalEntryId',
    onDelete: 'CASCADE',
  })
  journalEntry: JournalEntryEntity;
}
