import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { ExperienceLevelEnum } from '../enums/experience-level.enum';
import { VendorEntity } from './vendor.entity';

@Table({
  tableName: 'fields',
  modelName: 'fields',
})
export class FieldEntity extends BaseEntity {
  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  specializationId: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'specializationId',
    constraints: false,
    as: 'specialization',
  })
  specialization?: LookupEntity;

  @Column
  yearOfExperience: number;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  accountId?: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'accountId',
    constraints: false,
    as: 'accounts',
    onDelete: 'SET NULL',
  })
  account?: LookupEntity;

  @Column({
    type: DataType.ENUM,
    values: Object.values(ExperienceLevelEnum),
  })
  experienceLevel: ExperienceLevelEnum;

  @Column
  wordCount: string;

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
