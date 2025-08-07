import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';

@Table({
  tableName: 'lookups',
  modelName: 'lookups',
  indexes: [
    {
      type: 'UNIQUE',
      fields: ['name', 'lookupType'],
    },
  ],
})
export class LookupEntity extends BaseEntity {
  @Column({
    allowNull: false,
  })
  name: string;

  @Column
  lookupType: string;

  @Column({
    defaultValue: true,
  })
  active: boolean;

  @Column({
    defaultValue: false,
  })
  default: boolean;
}
