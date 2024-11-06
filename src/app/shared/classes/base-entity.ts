import { Sequelize } from 'sequelize';
import {
  Model,
  CreatedAt,
  UpdatedAt,
  Column,
  PrimaryKey,
  AutoIncrement,
  DeletedAt,
  DataType,
} from 'sequelize-typescript';

export class BaseEntity extends Model {
  @PrimaryKey
  @AutoIncrement
  @Column(DataType.BIGINT)
  id: number;

  @Column({
    type: DataType.UUID,
    allowNull: false,
    unique: true,
    defaultValue: Sequelize.literal('uuid_generate_v4()'),
  })
  uuid: string;

  @CreatedAt
  @Column({
    defaultValue: Sequelize.literal('now()'),
  })
  createdAt: Date;

  @UpdatedAt
  @Column({
    defaultValue: Sequelize.literal('now()'),
  })
  updatedAt: Date;

  @DeletedAt
  deletedAt: Date;
}
