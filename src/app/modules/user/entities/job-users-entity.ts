import {
  Table,
  Column,
  ForeignKey,
  DataType,
  BelongsTo,
  Model,
} from 'sequelize-typescript';
import { UserEntity } from './user.entity';
import { JobEntity } from '../../project/entities/job.entity';

@Table({
  tableName: 'job-users',
  timestamps: false,
})
export class JobUserEntity extends Model<JobUserEntity> {
  @ForeignKey(() => JobEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    primaryKey: true,
  })
  jobId: number;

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

  @BelongsTo(() => JobEntity)
  job: JobEntity;

  @BelongsTo(() => UserEntity)
  user: UserEntity;
}
