import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
import { UserEntity } from '../../user/entities/user.entity';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { ContactEntity } from '../../setting/contact/entities/contact.entity';
import { ContactTypeEnum } from '../../setting/contact/enums/contact-type.enum';
import { ClientEntity } from './client.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { PriceListTypeEnum } from '../../finance/price-list/enums/price-list-type.enum';
import { WWCEntity } from './wwc-entity';
import { ProjectEntity } from '../../project/entities/project.entity';
import { PoClosing } from '../enums/po-closing.enum';
import { PurchaseOrder } from '../../finance/purchase-order/entities/purchase-order.entity';

@Table({
  tableName: 'client_offices',
  modelName: 'client_offices',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'tenantId', 'clientId'],
    },
  ],
})
// add status boolean field here and in migratoion file
export class ClientOfficeEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: true,
  })
  address: string;

  @Column({
    allowNull: true,
  })
  code: string;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  default: boolean;

  @Column({
    type: DataType.ENUM(...Object.values(PoClosing)),
    allowNull: false,
    defaultValue: PoClosing.WEEKLY,
  })
  poClosing: PoClosing;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: true,
  })
  status: boolean;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  countryId: number;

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

  @ForeignKey(() => ClientEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  clientId: number;

  @BelongsTo(() => ClientEntity, {
    foreignKey: 'clientId',
    onDelete: 'CASCADE',
  })
  client: ClientEntity;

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

  @HasMany(() => ContactEntity, {
    foreignKey: 'contactId',
    constraints: false,
    scope: {
      contactType: ContactTypeEnum.CLIENT,
    },
  })
  contacts: ContactEntity[];

  @HasMany(() => PurchaseOrder, {
    foreignKey: 'clientOfficeId',
    as: 'purchaseOrders',
  })
  purchaseOrders: PurchaseOrder[];


  @HasMany(() => PriceListEntity, {
    foreignKey: 'priceListableId',
    constraints: false,
    scope: {
      priceListableType: PriceListTypeEnum.CLIENT,
    },
  })
  priceList: PriceListEntity[];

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

  @HasMany(() => WWCEntity, {
    foreignKey: 'clientOfficeId',
  })
  wwc: WWCEntity[];

  @HasMany(() => ProjectEntity, {
    foreignKey: 'clientOfficeId',
  })
  projects: ProjectEntity[];

}
