import { BelongsTo, Column, DataType, ForeignKey, HasMany, Model, Table } from 'sequelize-typescript';
import { ProjectEntity } from './project.entity';
import { ProjectTaskStatusEntity } from './project-task-status.entity';

@Table({
  tableName: 'task_status_templates',
  modelName: 'TaskStatus',
  timestamps: true,
})
export class TaskStatusTemplateEntity extends Model<TaskStatusTemplateEntity> {
 @Column({
    type: DataType.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  name: string;

  @HasMany(() => ProjectTaskStatusEntity, { foreignKey: 'statusTemplateId' })
  projectStatuses: ProjectTaskStatusEntity[];
}