import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  HasOne,
  Table,
} from 'sequelize-typescript';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { ClientEntity } from '../../client/entities/client.entity';
import { ProjectStatusEnum } from '../enums/project-status.enum';
import { JobEntity } from './job.entity';
import { FolderEntity } from '../../file-manager/entities/folder.entity';
import { ClientOfficeEntity } from '../../client/entities/client-office.entity';
import { AddOnesEntity } from '../../../../app/shared/entities/addOnes.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { ProjectUserEntity } from '../../user/entities/project-users.entity';
import { TaskStatusTemplateEntity } from './task-status.entity';
import { ProjectTaskStatusEntity } from './project-task-status.entity';

@Table({
  tableName: 'projects',
  modelName: 'projects',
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
export class ProjectEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @ForeignKey(() => ClientOfficeEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  clientOfficeId: number;

  @BelongsTo(() => ClientOfficeEntity, {
    foreignKey: 'clientOfficeId',
    onDelete: 'SET NULL',
  })
  clientOffice: ClientOfficeEntity;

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

  @HasMany(() => JobEntity)
  jobs: JobEntity[];

  @ForeignKey(() => LookupEntity)
  @Column({
    allowNull: true,
    type: DataType.BIGINT,
  })
  specializationId?: number;

  @BelongsTo(() => LookupEntity, {
    foreignKey: 'specializationId',
    constraints: false,
    as: 'specialization',
    onDelete: 'SET NULL',
  })
  specialization?: LookupEntity;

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

  // @ForeignKey(() => UserEntity)
  // @Column({
  //   allowNull: true,
  //   type: DataType.BIGINT,
  // })
  // primaryPMId: number;

  // @BelongsTo(() => UserEntity, {
  //   foreignKey: 'primaryPMId',
  //   onDelete: 'SET NULL',
  // })
  // primaryPM: UserEntity;

  // @ForeignKey(() => UserEntity)
  // @Column({
  //   allowNull: true,
  //   type: DataType.BIGINT,
  // })
  // secondaryPMId?: number;

  // @BelongsTo(() => UserEntity, {
  //   foreignKey: 'secondaryPMId',
  //   onDelete: 'SET NULL',
  // })
  // secondaryPM?: UserEntity;

  // @ForeignKey(() => UserEntity)
  // @Column({
  //   allowNull: true,
  //   type: DataType.BIGINT,
  // })
  // salesPersonId: number;

  // @BelongsTo(() => UserEntity, {
  //   foreignKey: 'salesPersonId',
  //   onDelete: 'SET NULL',
  // })
  // salesPerson: UserEntity;

  // @ForeignKey(() => UserEntity)
  // @Column({
  //   allowNull: true,
  //   type: DataType.BIGINT,
  // })
  // accountManagerId: number;

  // @BelongsTo(() => UserEntity, {
  //   foreignKey: 'accountManagerId',
  //   onDelete: 'SET NULL',
  // })
  // accountManager: UserEntity;

  @Column({
    type: DataType.DATE,
  })
  startDate?: Date;

  @Column({
    type: DataType.DATE,
  })
  deadline?: Date;

  @Column({
    type: DataType.TEXT,
  })
  description?: string;

  @Column({
    type: DataType.TEXT,
  })
  clientNote?: string;

  @Column({
    type: DataType.TEXT,
  })
  internalNote?: string;

  @Column({
    type: DataType.ENUM(...Object.values(ProjectStatusEnum)),
    allowNull: false,
    defaultValue: ProjectStatusEnum.PENDING,
  })
  status: ProjectStatusEnum;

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

  @HasOne(() => FolderEntity, {
    foreignKey: 'referenceId',
    constraints: false,
    scope: {
      referenceType: 'project',
    },
  })
  attachments: FolderEntity;

  @HasMany(() => ProjectTaskStatusEntity, {
    foreignKey: 'projectId',
    as: 'taskStatuses',
    onDelete: 'CASCADE',
  })
  taskStatuses: ProjectTaskStatusEntity[];

  @BelongsToMany(() => UserEntity, () => ProjectUserEntity)
  users: UserEntity[];

  static associate() {
    ProjectEntity.hasMany(AddOnesEntity, {
      foreignKey: 'entityId',
      sourceKey: 'id',
      as: 'addOnes',
      scope: {
        entityName: 'Project',
      },
    });

    ProjectEntity.hasMany(CustomFieldValueEntity, {
      foreignKey: 'entityId',
      as: 'customFieldValues',
    });

    CustomFieldValueEntity.belongsTo(ProjectEntity, {
      foreignKey: 'entityId',
      targetKey: 'id',
      as: 'project',
    });
  }
}
