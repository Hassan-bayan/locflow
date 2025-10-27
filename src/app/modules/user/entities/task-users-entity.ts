import {
  Table,
  Column,
  ForeignKey,
  DataType,
  BelongsTo,
  Model,
} from 'sequelize-typescript';
import { UserEntity } from './user.entity';
import { TaskEntity } from '../../project/entities/task.entity';

@Table({
  tableName: 'task-users',
  timestamps: false,
})
export class TaskUserEntity extends Model<TaskUserEntity> {
  @ForeignKey(() => TaskEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    primaryKey: true,
  })
  taskId: number;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    primaryKey: true,
  })
  userId: number;

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  role?: string;

  @BelongsTo(() => TaskEntity)
  task: TaskEntity;

  @BelongsTo(() => UserEntity)
  user: UserEntity;
}
