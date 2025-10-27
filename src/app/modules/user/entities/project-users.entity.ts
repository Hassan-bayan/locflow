import {
  Table,
  Column,
  ForeignKey,
  DataType,
  BelongsTo,
  Model,
} from 'sequelize-typescript';
import { UserEntity } from './user.entity';
import { ProjectEntity } from '../../project/entities/project.entity';

@Table({
  tableName: 'project_users',
  timestamps: false,
})
export class ProjectUserEntity extends Model<ProjectUserEntity> {
  @ForeignKey(() => ProjectEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    primaryKey: true,
  })
  projectId: number;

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

  @BelongsTo(() => ProjectEntity)
  project: ProjectEntity;

  @BelongsTo(() => UserEntity)
  user: UserEntity;
}
