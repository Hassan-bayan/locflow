import { BelongsTo, Column, DataType, ForeignKey, Model, Table } from 'sequelize-typescript';
import { ProjectEntity } from './project.entity';

@Table({
  tableName: 'task_statuses',
  modelName: 'TaskStatus',
  timestamps: true, // enables createdAt/updatedAt
})
export class TaskStatusEntity extends Model<TaskStatusEntity> {
  @Column({
    type: DataType.BIGINT,
    autoIncrement: true,
    primaryKey: true,
  })
  id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
    unique: true,
  })
  name: string;

  @Column({
    type: DataType.INTEGER,
    allowNull: false,
    defaultValue: 0,
  })
  order: number;

  @ForeignKey(() => ProjectEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: true, // 👈 nullable FK
  })
  projectId?: number;

  @BelongsTo(() => ProjectEntity, {
    foreignKey: 'projectId',
    onDelete: 'CASCADE',
  })
  project?: ProjectEntity;
}