import { LanguageEntity } from '../../setting/language/entities/language.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { ServiceEntity } from '../../setting/service/entities/service.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';

@Table({
  tableName: 'test_certificates',
  modelName: 'test_certificates',
  indexes: [
    {
      fields: ['tenantId'],
    },
  ],
})
export class TestCertificateEntity extends BaseEntity {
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

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  specializationId: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'specializationId',
    constraints: false,
    as: 'country',
  })
  specialization?: LookupEntity;

  @ForeignKey(() => ServiceEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  serviceId: number;

  @BelongsTo(() => ServiceEntity, {
    foreignKey: 'serviceId',
    onDelete: 'CASCADE',
  })
  service?: ServiceEntity;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  sourceLanguageId: number;

  @ForeignKey(() => LanguageEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  targetLanguageId: number;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'targetLanguageId',
  })
  targetLanguages: LanguageEntity;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'sourceLanguageId',
  })
  sourceLanguage: LanguageEntity;
}
