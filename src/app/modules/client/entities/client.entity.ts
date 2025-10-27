import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
// import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { SourceEnum } from '../enums/source.enum';
import { ClientOfficeEntity } from './client-office.entity';
import { AddOnesEntity } from '../../../../app/shared/entities/addOnes.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { ClientToolEntity } from './client-tool-entity';

@Table({
  tableName: 'clients',
  modelName: 'clients',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name'],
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

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'countryId',
    constraints: false,
    as: 'country',
    onDelete: 'SET NULL',
  })
  country?: LookupEntity;

  @Column({
    allowNull: true,
  })
  state: string;

  @HasMany(() => ClientToolEntity, {
  foreignKey: 'clientId',
  as: 'clientTools',
})
clientTools: ClientToolEntity[];



  @Column({
    allowNull: true,
    type: DataType.ENUM,
    values: Object.values(SourceEnum),
  })
  source: SourceEnum;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  accountManagerId: number;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  userId: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'accountManagerId',
    as: 'accountManager',
    onDelete: 'SET NULL',
  })
  accountManager: UserEntity;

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

  @HasMany(() => PriceListEntity, {
    foreignKey: 'priceListableId',
    scope: { priceListableType: 'client' },
    as: 'priceLists',
  })
  priceLists: PriceListEntity[];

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

}
