import {
  Table,
  Column,
  DataType,
  ForeignKey,
  BelongsTo,
} from 'sequelize-typescript';
import { RequestEntity } from './request.entity';
import { BaseEntity } from '../../../shared/classes/base-entity';

export enum RequestFileDirection {
  IN = 'in',
  OUT = 'out',
}

@Table({ tableName: 'request_files', timestamps: true, paranoid: true })
export class RequestFileEntity extends BaseEntity {
  @ForeignKey(() => RequestEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  requestId: number;

  @BelongsTo(() => RequestEntity, {
    foreignKey: 'requestId',
    onDelete: 'CASCADE',
  })
  request: RequestEntity;

  @Column({
    type: DataType.ENUM(...Object.values(RequestFileDirection)),
    allowNull: false,
    defaultValue: RequestFileDirection.IN,
  })
  direction: RequestFileDirection;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  attachmentUrl: string;
}
