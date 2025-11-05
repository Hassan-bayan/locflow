import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
  HasMany,
  BeforeCreate,
  BeforeUpdate,
  CreatedAt,
  UpdatedAt,
  DeletedAt,
} from 'sequelize-typescript';
import { Sequelize } from 'sequelize';
import { BaseEntity } from '../../../shared/classes/base-entity';
import { UserEntity } from '../../user/entities/user.entity';
import { TaskEntity } from '../../project/entities/task.entity';
import { JobEntity } from '../../project/entities/job.entity';
import { TenantEntity } from '../../tenant/entities/tenant.entity';
import { RequestFileEntity } from './request-file.entity';

export interface IAttachment {
  fileId: number;
  originalName: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType?: string;
  attachmentType?: 'source' | 'reference' | 'instruction' | 'other';
  description?: string;
  isPublic?: boolean;
  uploadedAt?: Date;
  uploadedById?: number;
}

export interface ITaskService {
  serviceId: number;
  category: string;
  sourceLanguage: string;
  targetLanguage: string;
  field: string;
  country: string;
  quantity: number;
  workUnitId: number;
  callingRate: number;
  price: number;
  notes?: string;
  additionalRequirements?: object;
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedAt?: Date;
  completedAt?: Date;
}

@Table({
  tableName: 'requests',
  modelName: 'requests',
})
export class RequestEntity extends BaseEntity {
  @Column({ allowNull: false })
  title: string;

  @Column({ type: DataType.TEXT })
  description?: string;

  @Column({
    type: DataType.ENUM,
    values: ['vm', 'le', 'dtp', 'quote_request'],
    allowNull: false,
    field: 'request_type',
    comment: 'VM Request, Language Expert, Desktop Publishing, Quote Request',
  })
  requestType: string;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    field: 'request_purpose',
    comment: 'Purpose of the request - why it is needed',
  })
  requestPurpose: string;

  @Column({
    type: DataType.ENUM,
    values: [
      'pending',
      'assigned',
      'in_progress',
      'review',
      'completed',
      'cancelled',
      'on_hold',
    ],
    defaultValue: 'pending',
  })
  status: string;

  @Column({
    type: DataType.ENUM,
    values: ['low', 'medium', 'high', 'urgent'],
    defaultValue: 'medium',
  })
  priority: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    field: 'deadline_date',
    comment: 'Expected completion deadline',
  })
  deadlineDate: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
    field: 'expected_tat',
    comment: 'Expected Turnaround Time',
  })
  expectedTaT: Date;

  @ForeignKey(() => TaskEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    field: 'task_id',
    comment: 'Task this request is related to',
  })
  taskId?: number;

  @BelongsTo(() => TaskEntity, {
    foreignKey: 'taskId',
    onDelete: 'SET NULL',
  })
  task?: TaskEntity;

  @ForeignKey(() => JobEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    field: 'job_id',
    comment: 'Job this request is related to (for VM type requests)',
  })
  jobId?: number;

  @BelongsTo(() => JobEntity, {
    foreignKey: 'jobId',
    onDelete: 'SET NULL',
  })
  job?: JobEntity;

  @ForeignKey(() => TenantEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true,
    field: 'tenant_id',
  })
  tenantId?: number;

  @BelongsTo(() => TenantEntity, {
    foreignKey: 'tenantId',
    onDelete: 'CASCADE',
  })
  tenant?: TenantEntity;

  @Column({ type: DataType.TEXT })
  notes?: string;

  @Column({
    type: DataType.JSON,
    field: 'custom_fields',
  })
  customFields?: object;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.BIGINT,
    field: 'created_by_id',
  })
  createdById?: number;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.BIGINT,
    field: 'updated_by_id',
  })
  updatedById?: number;

  @BelongsTo(() => UserEntity, { as: 'createdBy' })
  createdBy?: UserEntity;

  @BelongsTo(() => UserEntity, { as: 'updatedBy' })
  updatedBy?: UserEntity;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    field: 'client_info',
    comment: 'Client information object containing client details',
  })
  clientInfo?: object;

  @Column({
    type: DataType.JSON,
    allowNull: true,
    field: 'task_services',
    comment: 'Array of task services with their details',
  })
  taskServices?: ITaskService[];

  @HasMany(() => RequestFileEntity, { foreignKey: 'requestId' })
  files?: RequestFileEntity[];

  @Column({
    type: DataType.JSON,
    allowNull: true,
    comment: 'Array of user IDs assigned to this request',
  })
  people?: string[];

  @CreatedAt
  @Column({
    field: 'created_at',
    defaultValue: Sequelize.literal('now()'),
  })
  createdAt: Date;

  @UpdatedAt
  @Column({
    field: 'updated_at',
    defaultValue: Sequelize.literal('now()'),
  })
  updatedAt: Date;

  @DeletedAt
  @Column({
    field: 'deleted_at',
  })
  deletedAt: Date;

  @BeforeCreate
  @BeforeUpdate
  static async validateDeadline(instance: RequestEntity) {
    if (instance.deadlineDate && instance.deadlineDate <= new Date()) {
      throw new Error('Deadline date must be in the future');
    }
  }
}
