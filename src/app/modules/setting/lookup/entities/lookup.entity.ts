import {
  BelongsTo,
  BelongsToMany,
  Column,
  DataType,
  ForeignKey,
  Table,
} from 'sequelize-typescript';
import { ClientEntity } from '../../../../../app/modules/client/entities/client.entity';
import { BaseEntity } from '../../../../../app/shared/classes/base-entity';
import { JobEntity } from 'src/app/modules/project/entities/job.entity';
import { JobLookupEntity } from 'src/app/modules/project/entities/job-lookup.entity';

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

  @BelongsToMany(() => ClientEntity, {
    through: 'client_tools',
    foreignKey: 'lookupId',
    otherKey: 'clientId',
    as: 'clients',
  })
  clients: ClientEntity[];

  @BelongsToMany(() => JobEntity, () => JobLookupEntity)
  jobs: JobEntity[];

}
