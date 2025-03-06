import { Column, DataType, Table, Model } from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';

export enum QuotationEnum {
  PENDING = 'Pending',
  APPROVED = 'Approved',
}

@Table({ tableName: 'vendor_quotations', modelName: 'vendor_quotations'})
export class VendorQuotationEntity extends BaseEntity {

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
