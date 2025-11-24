import {
  AfterUpdate,
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  HasMany,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { LanguageEntity } from '../../setting/language/entities/language.entity';
import { ProjectEntity } from './project.entity';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { ServiceEntity } from '../../setting/service/entities/service.entity';
import { TaskEntity } from './task.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { JobUserEntity } from '../../user/entities/job-users-entity';
import { PurchaseOrder } from '../../finance/purchase-order/entities/purchase-order.entity';
import { PurchaseOrderJobEntity } from '../../finance/purchase-order/entities/purchase-order-job.entity';
import { JobStatus } from '../enums/job-status.enum';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { JobLookupEntity } from './job-lookup.entity';
import { JobPOStatus } from '../enums/job-po-status.enum';
import { ProjectStatusEnum } from '../enums/project-status.enum';

@Table({
  tableName: 'jobs',
  modelName: 'jobs',
  indexes: [
    {
      fields: ['tenantId', 'projectId', 'name'],
    },
    {
      fields: ['tenantId'],
    },
  ],
})
export class JobEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    type: DataType.DATE,
  })
  startDate?: Date;

  @Column({
    type: DataType.DATE,
  })
  endDate?: Date;

  @Column({
    type: DataType.DATE,
  })
  completedAt?: Date;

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
  service: ServiceEntity;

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
  targetLanguage: LanguageEntity;

  @BelongsTo(() => LanguageEntity, {
    foreignKey: 'sourceLanguageId',
  })
  sourceLanguage: LanguageEntity;

  @ForeignKey(() => ProjectEntity)
  @Column({
    allowNull: false,
    type: DataType.BIGINT,
  })
  projectId: number;

  @BelongsTo(() => ProjectEntity, {
    foreignKey: 'projectId',
  })
  project: ProjectEntity;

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

  @HasMany(() => TaskEntity)
  tasks: TaskEntity[];

  @Column({
    allowNull: false,
  })
  workQuantity: number;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    defaultValue: null,
  })
  customTotalPrice: {
    price: number;
    currencyId: number;
  } | null;

  @Column({
    type: DataType.TEXT,
  })
  jobInstructions?: string;

  @Column({
    type: DataType.ENUM(...Object.values(JobStatus)),
    defaultValue: JobStatus.New,
  })
  status: JobStatus;

  @Column({
    type: DataType.ENUM(...Object.values(JobPOStatus)),
    defaultValue: JobPOStatus.Pending,
  })
  purchaseOrderStatus: JobPOStatus;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  clientService?: string;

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

  @BelongsToMany(() => PurchaseOrder, () => PurchaseOrderJobEntity)
  purchaseOrders: PurchaseOrder[];

  @BelongsToMany(() => UserEntity, () => JobUserEntity)
  users: UserEntity[];

  @BelongsToMany(() => LookupEntity, () => JobLookupEntity)
  lookups: LookupEntity[];

  @AfterUpdate
  static async changeToInvoiced(job: JobEntity, options) {
    try {
      const changed = job.changed('purchaseOrderStatus');

      if (changed &&
        job.purchaseOrderStatus == JobPOStatus.Confirmed &&
        job.status !== JobStatus.Invoiced) {

        job.status = JobStatus.Invoiced;
        await job.save({
          transaction: options.transaction,
          hooks: false // Prevent infinite loop
        });
      }
    } catch (error) {
      console.error('Error updating job status after PO update:', error);
    }
  }

  @AfterUpdate
  static async changeProjectToInProgress(job: JobEntity, options) {
    try {
      const statusChanged = job.previous('status') !== job.status;

      if (statusChanged && job.status === JobStatus.In_Progress) {
        const project = await ProjectEntity.findByPk(job.projectId, {
          transaction: options.transaction,
        });

        if (project && project.status === ProjectStatusEnum.NEW) {
          project.status = ProjectStatusEnum.IN_PROGRESS;
          await project.save({
            transaction: options.transaction,
            hooks: false,
          });
        }
      }
    } catch (error) {
      console.error('Error updating project status after job update:', error);
    }
  }


  @AfterUpdate
  static async changeProjectToCompleted(job: JobEntity, options) {
    try {
      const statusChanged = job.previous('status') !== job.status;

      if (statusChanged && job.status === JobStatus.Completed) {

        const jobs = await JobEntity.findAll({
          where: { projectId: job.projectId },
          transaction: options.transaction,
        });

        const allCompleted = jobs.every(j => j.status === JobStatus.Completed);

        if (allCompleted) {
          const project = await ProjectEntity.findByPk(job.projectId, {
            transaction: options.transaction,
          });

          if (project && project.status !== ProjectStatusEnum.COMPLETED) {
            project.status = ProjectStatusEnum.COMPLETED;
            await project.save({
              transaction: options.transaction,
              // hooks: false,
            });
          }
        }
      }
    } catch (error) {
      console.error('Error updating project status after job completion:', error);
    }
  }


  @AfterUpdate
  static async changeProjectToInvoiced(job: JobEntity, options) {
    try {
      const changed = job.changed('status');

      if (changed && job.status === JobStatus.Invoiced) {
        const jobs = await JobEntity.findAll({
          where: { projectId: job.projectId },
          transaction: options.transaction,
        });

        const allInvoiced = jobs.every(j => j.status === JobStatus.Invoiced);

        if (allInvoiced) {
          const project = await ProjectEntity.findByPk(job.projectId, {
            transaction: options.transaction,
          });

          if (project && project.status !== ProjectStatusEnum.INVOICED) {
            project.status = ProjectStatusEnum.INVOICED;
            await project.save({
              transaction: options.transaction,
              hooks: false,
            });
          }
        }
      }
    } catch (error) {
      console.error('Error updating project status after job completion:', error);
    }
  }
}