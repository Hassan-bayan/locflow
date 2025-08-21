import {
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
import { UserEntity } from "../../user/entities/user.entity";
import { TaskStatusEntity } from './task-status.entity';
import { TaskType } from '../enums/task-type.enum';
import { TaskFileEntity } from './task-files.entity';
import { LETaskTeamMemberEntity } from './le-team-task-.entity';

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
    defaultValue: TaskType.TRANSLATION,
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
    allowNull: true,
  })
  workQuantity: number;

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

  @ForeignKey(() => TaskStatusEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
    defaultValue: 1,
  })
  statusId: number;

  @BelongsTo(() => TaskStatusEntity, { foreignKey: 'statusId' })
  status: TaskStatusEntity;

  // @Column({
  //   type: DataType.ARRAY(DataType.BIGINT), // array of user IDs
  //   allowNull: true,
  // })
  // leTeam?: number[];

  // @BelongsToMany(() => UserEntity, {
  //   through: 'task_team_members', // optional: if you decide to normalize instead of array
  //   foreignKey: 'taskId',
  //   otherKey: 'userId',
  // })
  // leTeamUsers?: UserEntity[];

  @HasMany(() => TaskFileEntity, { onDelete: 'CASCADE' })
  files: TaskFileEntity[];

  @BelongsToMany(() => UserEntity, {
    through: () => LETaskTeamMemberEntity,
    foreignKey: 'taskId',
    otherKey: 'userId',
  })
  leTeamUsers?: UserEntity[];

}
