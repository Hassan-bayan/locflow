import { Column, Table } from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
@Table({
  tableName: 'permissions',
  modelName: 'permissions',
})
export class PermissionEntity extends BaseEntity {
  @Column({
    allowNull: false,
    unique: true,
  })
  name: string;
}
