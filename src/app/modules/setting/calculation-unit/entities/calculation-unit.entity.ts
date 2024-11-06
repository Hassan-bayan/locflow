import { TenantEntity } from '../../../tenant/entities/tenant.entity';
import { CalculationUnitTypeEnum } from '../enums/calculation-unit.enum';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';

@Table({
  tableName: 'calculation_units',
  modelName: 'calculation_units',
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
export class CalculationUnitEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.DECIMAL,
    defaultValue: '0.00',
  })
  exchangeRatio: string;

  @Column({
    allowNull: false,
    type: DataType.ENUM,
    values: Object.values(CalculationUnitTypeEnum),
    defaultValue: CalculationUnitTypeEnum.PERCENTAGE,
  })
  type: CalculationUnitTypeEnum;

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

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: false,
  })
  default: boolean;
}
