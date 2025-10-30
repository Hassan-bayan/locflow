import { Column, ForeignKey, Table, Model, DataType } from 'sequelize-typescript';
import { JobEntity } from './job.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';

@Table({
  tableName: 'job_lookups',
  timestamps: false,
})
export class JobLookupEntity extends Model<JobLookupEntity> {
  @ForeignKey(() => JobEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  jobId: number;

  @ForeignKey(() => LookupEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  lookupId: number;
}
