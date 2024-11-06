import { Column, DataType, Table, Unique } from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
@Table({
  tableName: 'tenants',
  modelName: 'tenants',
})
export class TenantEntity extends BaseEntity {
  @Unique
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: true,
  })
  logo: string;

  @Column({
    allowNull: true,
    type: DataType.TEXT,
  })
  address: string;

  @Unique
  @Column({
    allowNull: false,
  })
  email: string;

  @Unique
  @Column({
    allowNull: false,
  })
  phone: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;
}
