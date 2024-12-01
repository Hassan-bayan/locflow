import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { JobEntity } from './job.entity';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { VendorEntity } from '../../vendor/entities/vendor.entity';
import { UserEntity } from "../../user/entities/user.entity";

@Table({
  tableName: 'tasks',
  modelName: 'tasks',
  indexes: [
    {
      fields: ['jobId'],
    },
  ],
})
export class TaskEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @ForeignKey(() => JobEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  jobId: number;

  @BelongsTo(() => JobEntity, {
    foreignKey: 'jobId',
  })
  job: JobEntity;

  @ForeignKey(() => CalculationUnitEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  calculationUnitId: number;

  @BelongsTo(() => CalculationUnitEntity, {
    foreignKey: 'calculationUnitId',
  })
  calculationUnit: CalculationUnitEntity;

  @Column({
    type: DataType.TEXT,
  })
  description?: string;

  @Column({
    type: DataType.DATE,
  })
  startDate?: Date;

  @Column({
    type: DataType.DATE,
  })
  endDate?: Date;

  @ForeignKey(() => VendorEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  vendorId?: number;

  @BelongsTo(() => VendorEntity, {
    foreignKey: 'vendorId',
    onDelete: 'SET NULL',
  })
  vendor: VendorEntity;

  @Column({
    allowNull: false,
  })
  workQuantity: number;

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
}
