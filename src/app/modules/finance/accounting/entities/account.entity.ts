import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  Column,
  DataType,
  Table,
  HasMany,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import { AccountTypeEntity } from './account-type.entity';
import { CurrencyEntity } from 'src/app/modules/setting/currency/entities/currency.entity';

@Table({
  tableName: 'accounts',
  modelName: 'accounts',
  indexes: [
    {
      fields: ['name', 'tenantId'],
    },
    {
      fields: ['code', 'tenantId'],
    },
  ],
})
export class AccountEntity extends BaseEntity {
  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  code: string;

  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: true,
  })
  localName: string;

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

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  description: string;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  })
  balance: number;

  @ForeignKey(() => AccountTypeEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  accountTypeId: number;

  @BelongsTo(() => AccountTypeEntity, {
    foreignKey: 'accountTypeId',
  })
  accountType: AccountTypeEntity;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  acceptPayments: boolean;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: true,
  })
  active: boolean;

  @ForeignKey(() => AccountEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  parentId: number;

  @BelongsTo(() => AccountEntity, {
    foreignKey: 'parentId',
    onDelete: 'CASCADE',
  })
  parent: AccountEntity;

  @ForeignKey(() => CurrencyEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  currencyId: number;

  @BelongsTo(() => CurrencyEntity, {
    foreignKey: 'currencyId',
    onDelete: 'CASCADE',
  })
  currency: CurrencyEntity;

  @HasMany(() => AccountEntity, { foreignKey: 'parentId' })
  children: AccountEntity[];

  // @HasMany(() => TransactionEntity)
  // transactions: TransactionEntity[];

  // @HasMany(() => TransferEntity, 'fromAccountId')
  // sentTransfers: TransferEntity[];

  // @HasMany(() => TransferEntity, 'toAccountId')
  // receivedTransfers: TransferEntity[];
}
