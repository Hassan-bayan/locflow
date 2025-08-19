import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { TaskEntity } from './task.entity';
import { TaskFileDirection } from '../enums/task-file-direction.enum';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';


@Table({ tableName: 'task_files', timestamps: true, paranoid: true })
export class TaskFileEntity extends BaseEntity {

  @ForeignKey(() => TaskEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  taskId: number;

  @BelongsTo(() => TaskEntity, { foreignKey: 'taskId', onDelete: 'CASCADE' })
  task: TaskEntity;

  @Column({
    type: DataType.ENUM(...Object.values(TaskFileDirection)),
    allowNull: false,
    defaultValue: TaskFileDirection.IN,
  })
  direction: TaskFileDirection;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  attachmentUrl: string;
}
