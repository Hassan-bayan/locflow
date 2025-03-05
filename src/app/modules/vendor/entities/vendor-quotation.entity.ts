import { Column, DataType, Table, Model } from 'sequelize-typescript';

export enum QuotationEnum {
  PENDING = 'Pending',
  APPROVED = 'Approved',
}

@Table({ tableName: 'vendor_quotations', timestamps: false })
export class VendorQuotationEntity extends Model<VendorQuotationEntity> {

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  email: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  country: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  currency: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  sourceLanguage: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  targetLanguage: string;

  @Column({
    type: DataType.ENUM(...Object.values(QuotationEnum)),
    allowNull: false,
    defaultValue: QuotationEnum.PENDING,
  })
  status: QuotationEnum;
}
