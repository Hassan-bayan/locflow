import { Column, DataType, Table } from 'sequelize-typescript';
import { BaseEntity } from '../../../shared/classes/base-entity';

@Table({ tableName: 'vendor_contracts' })
export class VendorContractEntity extends BaseEntity {
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  vendorId: number;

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
