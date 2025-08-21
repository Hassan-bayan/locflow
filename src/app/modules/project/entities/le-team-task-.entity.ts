import {
  Table,
  Column,
  Model,
  ForeignKey,
  PrimaryKey,
  AutoIncrement,
  BelongsTo,
} from 'sequelize-typescript';
import { TaskEntity } from './task.entity';
import { UserEntity } from '../../user/entities/user.entity';

@Table({ tableName: 'le_task_team_members', timestamps: false })
export class LETaskTeamMemberEntity extends Model<LETaskTeamMemberEntity> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => TaskEntity)
  @Column
  taskId: number;

  @ForeignKey(() => UserEntity)
  @Column
  userId: number;

  @BelongsTo(() => TaskEntity)
  task: TaskEntity;

  @BelongsTo(() => UserEntity)
  user: UserEntity;
}
