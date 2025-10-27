import { BelongsTo, Column, DataType, ForeignKey, Table } from "sequelize-typescript";
import { ClientEntity } from "./client.entity";
import { BaseEntity } from "../../../../app/shared/classes/base-entity";
import { LookupEntity } from "../../setting/lookup/entities/lookup.entity";

@Table({
  tableName: 'client_tools',
  modelName: 'ClientToolEntity',
  timestamps: true,
  paranoid: true,
})
export class ClientToolEntity extends BaseEntity {
  @ForeignKey(() => ClientEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  clientId: number;

  @ForeignKey(() => LookupEntity)
  @Column({
    type: DataType.BIGINT,
    allowNull: false,
  })
  toolId: number;

  @BelongsTo(() => ClientEntity)
  client: ClientEntity;

  @BelongsTo(() => LookupEntity, { as: 'lookup' })
  lookup: LookupEntity;
}
