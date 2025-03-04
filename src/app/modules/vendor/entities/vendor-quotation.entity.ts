import { Column, DataType, Table, HasMany, BelongsToMany, Model, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { EducationEntity } from './education.entity';
import { FieldEntity } from './field.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { VendorToolEntity } from './vendor-tool.entity';
import { VendorEntity } from './vendor.entity';

@Table({ tableName: 'vendor_quotations', timestamps: false })
export class VendorQuotationEntity extends Model<VendorQuotationEntity> {
  @ForeignKey(() => VendorEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  vendorId: number;

  @BelongsTo(() => VendorEntity)
  vendor: VendorEntity;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  email: string;

  @HasMany(() => EducationEntity)
  education: EducationEntity[];

  @HasMany(() => FieldEntity)
  field: FieldEntity[];

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  study: string;

  @BelongsToMany(() => LookupEntity, () => VendorToolEntity)
  tools: LookupEntity[];

  @Column({
    type: DataType.DATE,
    allowNull: false, 
  })
  quotationStartDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true, 
  })
  quotationEndDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  quotationStatus: string; 
}
