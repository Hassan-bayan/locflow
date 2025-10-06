

import { Table, Column, Model, DataType, ForeignKey, BelongsTo, Index, HasMany } from 'sequelize-typescript';
import { UserEntity } from '../../user/entities/user.entity';
import { ProjectEntity } from './project.entity';
import { TaskStatusTemplateEntity } from './task-status.entity';

@Table({
    tableName: 'project_task_statuses',
    modelName: 'ProjectTaskStatus',
    timestamps: true,
})
export class ProjectTaskStatusEntity extends Model<ProjectTaskStatusEntity> {
  @Column({
    type: DataType.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @ForeignKey(() => ProjectEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  projectId: number;

  @ForeignKey(() => TaskStatusTemplateEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  statusTemplateId: number;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  order: number;

  @BelongsTo(() => ProjectEntity)
  project: ProjectEntity;

  @BelongsTo(() => TaskStatusTemplateEntity, {
    foreignKey: 'statusTemplateId',
    as: 'template',
  })
  template: TaskStatusTemplateEntity;
}