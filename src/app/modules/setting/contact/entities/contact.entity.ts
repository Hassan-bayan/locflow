import { ContactTypeEnum } from '../enums/contact-type.enum';
import { Gender } from 'src/app/shared/enums/gender.enum';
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
import { PriceListEntity } from 'src/app/modules/finance/price-list/entities/price-list.entity';

@Table({
  tableName: 'contacts',
  modelName: 'contacts',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'contactType', 'tenantId'],
    },
    {
      type: 'UNIQUE',
      fields: ['email', 'contactType', 'tenantId'],
    },
    {
      fields: ['tenantId'],
    },
  ],
})
export class ContactEntity extends BaseEntity {
  @Column({
    type: DataType.ENUM,
    values: Object.values(ContactTypeEnum),
  })
  contactType: ContactTypeEnum;

  @Column
  contactId: number;

  @Column({ allowNull: false })
  email: string;

  @Column({ allowNull: false })
  name: string;

  @Column
  skype: string;

  @ForeignKey(() => TenantEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  tenantId: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    keyType: DataType.BIGINT,
  })
  tenant: TenantEntity;

  @Column
  phone: string;

  @Column({
    type: DataType.ENUM,
    values: Object.values(Gender),
  })
  gender: Gender;

  @Column
  postiton: string;

  @Column({ type: DataType.TEXT })
  notes: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: true,
  })
  default: boolean;

  @HasMany(() => PriceListEntity, {
    foreignKey: 'priceListableId',
    constraints: false,
    scope: {
      contactType: 'client',
    },
  })
  priceList: PriceListEntity[];
}
