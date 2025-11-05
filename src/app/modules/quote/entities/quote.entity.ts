import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { ClientEntity } from '../../client/entities/client.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { QuoteFileEntity } from './quote-file.entity';
import { LanguageEntity } from '../../setting/language/entities/language.entity';
import { ClientOfficeEntity } from '../../client/entities/client-office.entity';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';

@Table({
  tableName: 'quotes',
  modelName: 'quotes',
  indexes: [{ type: 'UNIQUE', fields: ['code', 'tenantId'] }],
})
export class QuoteEntity extends BaseEntity {
  @Column({
    allowNull: false,
    type: DataType.STRING,
  })
  name: string;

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

  @ForeignKey(() => ClientOfficeEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  clientOfficeId: number;

  @BelongsTo(() => ClientOfficeEntity, {
    foreignKey: 'clientOfficeId',
    onDelete: 'SET NULL',
  })
  clientOffice: ClientOfficeEntity;

  @ForeignKey(() => LookupEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
  })
  accountId: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'accountId',
    as: 'account',
    onDelete: 'SET NULL',
  })
  account: LookupEntity;

  @Column({
    allowNull: false,
    type: DataType.DATE,
  })
  endDate: Date;

  @Column({
    allowNull: false,
    type: DataType.DATE,
  })
  startDate: Date;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  sourceLanguageId: number;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'sourceLanguageId',
  })
  sourceLanguage: LanguageEntity;

  @Column({
    allowNull: false,
    type: DataType.ARRAY(DataType.BIGINT),
  })
  targetLanguageIds: number[];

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
    allowNull: false,
    type: DataType.STRING,
  })
  field: string;

  @Column({
    allowNull: false,
    type: DataType.TEXT,
  })
  instructions: string;

  @Column({
    allowNull: false,
    type: DataType.ENUM('IN_PROGRESS', 'CANCELLED', 'ON_HOLD', 'CONVERTED'),
  })
  status: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  cancelReason?: string;

  @HasMany(() => QuoteFileEntity, { foreignKey: 'quoteId' })
  files?: QuoteFileEntity[];
}
