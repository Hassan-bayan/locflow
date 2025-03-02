import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { EducationEntity } from './education.entity';
import { FieldEntity } from './field.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { PriceListTypeEnum } from '../../finance/price-list/enums/price-list-type.enum';
import { VendorToolEntity } from './vendor-tool.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { VendorRating } from './vendor-rating.entity';
import { VendorContractEntity } from './vendor-contract.entity';

@Table({
  tableName: 'vendors',
  modelName: 'vendors',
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
export class VendorEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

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
  })
  country?: LookupEntity;

  @Column({
    values: Object.values(VendorTypeEnum),
    type: DataType.ENUM,
    allowNull: false,
  })
  type: VendorTypeEnum;

  @Column
  contactNumber?: number;

  @Column({ type: DataType.TEXT })
  note?: string;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  userId: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'userId',
    onDelete: 'CASCADE',
  })
  user: UserEntity;

  @HasMany(() => EducationEntity)
  education: EducationEntity[];

  @HasMany(() => FieldEntity)
  field: FieldEntity[];

  @HasMany(() => VendorRating)
  rating: VendorRating[];

  @HasMany(() => PriceListEntity, {
    foreignKey: 'priceListableId',
    constraints: false,
    scope: {
      priceListableType: PriceListTypeEnum.VENDOR,
    },
  })
  priceList: PriceListEntity[];

  @BelongsToMany(() => LookupEntity, () => VendorToolEntity)
  tools: LookupEntity[];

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

  @HasMany(() => VendorContractEntity, {
    foreignKey: 'vendorId',
    onDelete: 'CASCADE',
  })
  contracts: VendorContractEntity[];

  static associate() {
    VendorEntity.hasMany(CustomFieldValueEntity, {
      foreignKey: 'entityId',
      as: 'customFieldValues',
    });

    CustomFieldValueEntity.belongsTo(VendorEntity, {
      foreignKey: 'entityId',
      targetKey: 'id',
      as: 'vendor',
    });
  }
}
