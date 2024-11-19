import { Column, HasMany, Table } from "sequelize-typescript";
import { BaseEntity } from "../classes/base-entity";
import { ClientEntity } from "src/app/modules/client/entities/client.entity";
import { ProjectEntity } from "src/app/modules/project/entities/project.entity";
import { AttrValuesEntity } from "./attributeValues.entity";


@Table({
    tableName: 'add_ones',
    modelName: 'add_ones',
    indexes: [],
})
export class AddOnesEntity extends BaseEntity {

    @Column({
        allowNull: false,
    })
    entityName: string;

    @Column({
        allowNull: false,
    })
    entityId: number;

    @Column({
        allowNull: false,
    })
    attrName: string;

    // @Column({
    //     allowNull: false,
    // })
    // attrValue: string;

    @HasMany(() => AttrValuesEntity, {
        foreignKey: 'addOnesId',
      })
      attrValues: AttrValuesEntity[];

    static associate() {
        AddOnesEntity.belongsTo(ClientEntity, {
          foreignKey: 'entityId',
          targetKey: 'id',
        });
        
        AddOnesEntity.belongsTo(ProjectEntity, {
            foreignKey: 'entityId',
            targetKey: 'id',
          });
      }
    
}
