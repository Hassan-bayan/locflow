import {
  Column,
  DataType,
  ForeignKey,
  Table,
  BelongsTo,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { AccountEntity } from './account.entity';

@Table({
  tableName: 'transfers',
  modelName: 'transfers',
  indexes: [
    {
      fields: ['referenceNumber'],
    },
  ],
})
export class TransferEntity extends BaseEntity {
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
  fromAccountId: number;

  @ForeignKey(() => AccountEntity)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  toAccountId: number;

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

  @BelongsTo(() => AccountEntity, 'fromAccountId')
  fromAccount: AccountEntity;

  @BelongsTo(() => AccountEntity, 'toAccountId')
  toAccount: AccountEntity;
}
