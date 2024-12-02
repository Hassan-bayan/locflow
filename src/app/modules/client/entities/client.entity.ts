import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { UserEntity } from '../../user/entities/user.entity';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { SourceEnum } from '../enums/source.enum';
import { ClientOfficeEntity } from './client-office.entity';
import { AddOnesEntity } from '../../../../app/shared/entities/addOnes.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';

@Table({
  tableName: 'clients',
  modelName: 'clients',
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
export class ClientEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: true,
  })
  email: string;

  @Column({
    allowNull: true,
  })
  contactNumber: string;

  @Column({
    allowNull: true,
  })
  taxNo: string;

  @Column({
    allowNull: true,
  })
  taxNo2: string;

  @Column({ defaultValue: true })
  individual: boolean;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  countryId: number;

  @Column({
    allowNull: true,
  })
  state: string;

  @ForeignKey(() => CurrencyEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  currencyId: number;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  accountManagerId: number;

  @Column({
    allowNull: true,
    type: DataType.ENUM,
    values: Object.values(SourceEnum),
  })
  source: SourceEnum;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'countryId',
    constraints: false,
    as: 'country',
    onDelete: 'SET NULL',
  })
  country?: LookupEntity;

  @BelongsTo(() => CurrencyEntity, {
    foreignKey: 'currencyId',
    onDelete: 'SET NULL',
  })
  currency?: CurrencyEntity;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'accountManagerId',
    onDelete: 'SET NULL',
  })
  accountManager?: UserEntity;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  salesPersonId?: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'salesPersonId',
    onDelete: 'SET NULL',
  })
  salesPerson?: UserEntity;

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

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  note?: string;

  @HasMany(() => ClientOfficeEntity, {
    foreignKey: 'clientId',
  })
  contacts: ClientOfficeEntity[];

  static associate() {
    ClientEntity.hasMany(AddOnesEntity, {
      foreignKey: 'entityId',
      sourceKey: 'id',
      as: 'addOnes',
      scope: {
        entityName: 'Client',
      },
    });

    ClientEntity.hasMany(CustomFieldValueEntity, {
      foreignKey: 'entityId',
      as: 'customFieldValues',
    });

    CustomFieldValueEntity.belongsTo(ClientEntity, {
      foreignKey: 'entityId',
      targetKey: 'id',
      as: 'client',
    });
  }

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
}
