import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { ServiceEntity } from 'src/app/modules/setting/service/entities/service.entity';
import { LookupEntity } from 'src/app/modules/setting/lookup/entities/lookup.entity';
import { UserEntity } from 'src/app/modules/user/entities/user.entity';
import { ClientEntity } from 'src/app/modules/client/entities/client.entity';
import { ProjectEntity } from 'src/app/modules/project/entities/project.entity';
import { LanguageEntity } from 'src/app/modules/setting/language/entities/language.entity';
import { QuotationStatusEnum } from '../enums/quotation.enum';
import { CalculationUnitEntity } from 'src/app/modules/setting/calculation-unit/entities/calculation-unit.entity';
import { TenantEntity } from 'src/app/modules/tenant/entities/tenant.entity';

@Table({
  tableName: 'quotations',
  modelName: 'quotations',
  indexes: [{ type: 'UNIQUE', fields: ['name', 'tenantId'] }],
})
export class QuotationEntity extends BaseEntity {
  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  name: string;

  @ForeignKey(() => ServiceEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  serviceId: number;

  @BelongsTo(() => ServiceEntity, {
    foreignKey: 'serviceId',
    onDelete: 'SET NULL',
  })
  service: ServiceEntity;

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  specializationId?: number;

  @ForeignKey(() => UserEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  primaryPMId: number;

  @BelongsTo(() => UserEntity, {
    foreignKey: 'primaryPMId',
    onDelete: 'SET NULL',
  })
  primaryPM: UserEntity;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'specializationId',
    constraints: false,
    as: 'specialization',
    onDelete: 'SET NULL',
  })
  specialization?: LookupEntity;

  @ForeignKey(() => ClientEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  clientId: number;

  @BelongsTo(() => ClientEntity, {
    foreignKey: 'clientId',
    onDelete: 'CASCADE',
  })
  client: ClientEntity;

  @ForeignKey(() => ProjectEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  projectId: number;

  @BelongsTo(() => ProjectEntity, {
    foreignKey: 'projectId',
    onDelete: 'SET NULL',
  })
  project: ProjectEntity;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  sourceLanguageId: number;

  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  targetLanguageId: number;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'sourceLanguageId',
  })
  sourceLanguage: LanguageEntity;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'targetLanguageId',
  })
  targetLanguage: LanguageEntity;

  @Column({
    type: DataType.ENUM,
    values: Object.values(QuotationStatusEnum),
    defaultValue: QuotationStatusEnum.NEW,
  })
  status: QuotationStatusEnum;

  @Column({
    type: DataType.DATE,
    allowNull: false,
  })
  quotationDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  validUntil?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  startDate?: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  endDate?: Date;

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
    allowNull: false,
  })
  workQuantity: number;

  @Column({
    type: DataType.TEXT,
  })
  jobInstructions?: string;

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
}
