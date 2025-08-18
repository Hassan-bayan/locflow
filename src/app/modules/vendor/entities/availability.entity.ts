import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import { UserEntity } from '../../user/entities/user.entity';

export enum AvailabilityStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  DAY_OFF = 'day_off',
}

@Table({
  tableName: 'user_availability',
  timestamps: true,
})
export class Availability extends Model {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  })
  id: number;

  @ForeignKey(() => UserEntity)
  @Column({
    type: DataType.INTEGER,
    allowNull: false,
  })
  @Index
  userId: number;

  @Column({
    type: DataType.DATEONLY,
    allowNull: false,
  })
  @Index
  date: string; // Format: YYYY-MM-DD

  @Column({
    type: DataType.ENUM(...Object.values(AvailabilityStatus)),
    allowNull: false,
    defaultValue: AvailabilityStatus.AVAILABLE,
  })
  status: AvailabilityStatus;

  @Column({
    type: DataType.TIME,
    allowNull: true,
  })
  startTime: string; // Format: HH:MM:SS (optional for time-specific availability)

  @Column({
    type: DataType.TIME,
    allowNull: true,
  })
  endTime: string; // Format: HH:MM:SS (optional for time-specific availability)

  @Column({
    type: DataType.STRING,
    allowNull: true,
  })
  notes: string;

  @BelongsTo(() => UserEntity)
  user: UserEntity;

  @Index(['userId', 'date'])
  static userDateIndex: void;
}
