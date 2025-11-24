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
import { JobEntity } from './job.entity';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { VendorEntity } from '../../vendor/entities/vendor.entity';
import { UserEntity } from '../../user/entities/user.entity';
import { TaskType } from '../enums/task-type.enum';
import { TaskFileEntity } from './task-files.entity';
import { LETaskTeamMemberEntity } from './le-team-task-.entity';
import { TaskStatusTemplateEntity } from './task-status.entity';
import { TaskUserEntity } from '../../user/entities/task-users-entity';
import { JobStatus } from '../enums/job-status.enum';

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

  @Column({
    type: DataType.ENUM(...Object.values(TaskType)),
    allowNull: false,
    defaultValue: TaskType.IN_HOUSE_TRANSLATION,
  })
  type: TaskType;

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
    allowNull: true,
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

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  clientService?: string;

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
    type: DataType.JSONB,
    allowNull: true,
  })
  proposalVendors?: any;

  @Column({
    allowNull: true,
  })
  workQuantity: number;

  @Column({
    type: DataType.DECIMAL(10, 2),
    allowNull: true,
  })
  vendorCost: number;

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

  @ForeignKey(() => TaskStatusTemplateEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    defaultValue: 1,
  })
  statusId: number;

  @Column({
    type: DataType.BOOLEAN,
    allowNull: true,
    defaultValue: null,
  })
  vendorBillable?: boolean;

  @BelongsTo(() => TaskStatusTemplateEntity, { foreignKey: 'statusId' })
  status: TaskStatusTemplateEntity;

  @HasMany(() => TaskFileEntity, { onDelete: 'CASCADE' })
  files: TaskFileEntity[];

  @BelongsToMany(() => UserEntity, {
    through: () => LETaskTeamMemberEntity,
    foreignKey: 'taskId',
    otherKey: 'userId',
  })
  leTeamUsers?: UserEntity[];

  @BelongsToMany(() => UserEntity, () => TaskUserEntity)
  taskUsers?: UserEntity[];

  @AfterUpdate
  static async changeToInProgress(task: TaskEntity, options) {
    try {
      if (task.statusId === 2) {
        const job = await JobEntity.findByPk(task.jobId);
        if (job && job.status === JobStatus.New) {
          job.status = JobStatus.In_Progress;
          await job.save({ transaction: options.transaction });
        }
      }
    } catch (error) {
      console.error('Error updating job status after task update:', error);
    }
  }

  @AfterUpdate
  static async changeToCompleted(task: TaskEntity, options) {
    try {
      if (task.statusId === 3) { // 3 = task completed
        const tasks = await TaskEntity.findAll({
          where: { jobId: task.jobId },
          transaction: options.transaction,
        });

        const allCompleted = tasks.every(t => t.statusId == 3);

        if (allCompleted) {
          const job = await JobEntity.findByPk(task.jobId, {
            transaction: options.transaction,
          });

          if (job && job.status === JobStatus.In_Progress) {
            job.status = JobStatus.Completed;
            job.completedAt = new Date();

            await job.save({
              transaction: options.transaction,
              // hooks: false
            });
          }
        }
      }
    } catch (error) {
      console.error('Error updating job status after task update:', error);
    }
  }
}