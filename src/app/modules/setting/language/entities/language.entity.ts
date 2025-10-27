import { BaseEntity } from 'src/app/shared/classes/base-entity';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';

@Table({
  tableName: 'languages',
  modelName: 'languages',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name'],
    },
  ],
})
export class LanguageEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column({
    allowNull: false,
  })
  symbol: string;

  @Column({
    allowNull: true,
    type: DataType.STRING,
  })
  dialect: string;

  @Column({
    allowNull: false,
  })
  ISOCode2L: string;

  @Column({
    allowNull: false,
  })
  ISOCode3L: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: false,
  })
  default: boolean;
}
