import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
// import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { VendorStatusEnum } from '../enums/vendor-status.enum';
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
import { EducationEntity } from './education.entity';
import { FieldEntity } from './field.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { PriceListTypeEnum } from '../../finance/price-list/enums/price-list-type.enum';
import { VendorToolEntity } from './vendor-tool.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { VendorRating } from './vendor-rating.entity';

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

  // @ForeignKey(() => TenantEntity)
  // @Column({
  //   allowNull: false,
  //   type: DataType.BIGINT,
  // })
  // tenantId: number;

  // @BelongsTo(() => TenantEntity, {
  //   foreignKey: 'tenantId',
  //   onDelete: 'CASCADE',
  // })
  // tenant: TenantEntity;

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

  @Column({ type: DataType.TEXT })
  paymentTerms?: string;

  @Column
  position?: string;

  @Column
  email?: string;

  @Column({
    type: DataType.JSON,
    allowNull: true,
  })
  bankDetails?: {
    fullName?: string;
    bankName?: string;
    paymentMethod?: string;
    accountNumber?: string;
  };

  @Column({
    type: DataType.ARRAY(DataType.STRING),
    allowNull: true,
  })
  languages?: string[];

  @Column({
    values: Object.values(VendorStatusEnum),
    type: DataType.ENUM,
    allowNull: false,
    defaultValue: VendorStatusEnum.ACTIVE,
  })
  status: VendorStatusEnum;

  @Column
  agreedToTermsAndNDA?: boolean;

  @Column
  isoCompliance?: boolean;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  userId: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'userId',
    onDelete: 'SET NULL',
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
