import { Column, DataType, Table, HasMany, BelongsToMany, Model } from 'sequelize-typescript';
import { EducationEntity } from './education.entity';
import { FieldEntity } from './field.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { VendorToolEntity } from './vendor-tool.entity';

@Table({ tableName: 'vendor_contracts', timestamps: false })
export class VendorContractEntity extends Model<VendorContractEntity> {
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  vendorId: number;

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
  contractStartDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true, 
  })
  contractEndDate: Date;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  contractStatus: string; 
}
