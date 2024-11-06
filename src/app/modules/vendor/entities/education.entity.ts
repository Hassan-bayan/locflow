import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { DegreeEnum } from '../enums/degree.enum';
import { GradeEnum } from '../enums/grade.enum';
import { VendorEntity } from './vendor.entity';

@Table({
  tableName: 'education',
  modelName: 'education',
})
export class EducationEntity extends BaseEntity {
  @Column
  organization?: string;

  @Column
  fieldOfStudy?: string;

  @Column({
    type: DataType.ENUM,
    values: Object.values(DegreeEnum),
  })
  degree: DegreeEnum;

  @Column({
    type: DataType.ENUM,
    values: Object.values(GradeEnum),
  })
  grade: GradeEnum;

  @Column({
    type: DataType.DATEONLY,
  })
  from: Date;

  @Column({
    type: DataType.DATEONLY,
  })
  to: Date;

  @ForeignKey(() => VendorEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  vendorId: number;

  @BelongsTo(() => VendorEntity, {
    foreignKey: 'vendorId',
    onDelete: 'CASCADE',
  })
  vendor: VendorEntity;
}
