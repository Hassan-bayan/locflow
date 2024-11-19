import { BelongsTo, Column, DataType, ForeignKey, Table } from "sequelize-typescript";
import { BaseEntity } from "../classes/base-entity";
import { AddOnesEntity } from "./addOnes.entity";

@Table({
    tableName: 'attr_values',
    modelName: 'attr_values',
    indexes: [],
})
export class AttrValuesEntity extends BaseEntity {

    @ForeignKey(() => AddOnesEntity)
    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    addOnesId: number;

    @BelongsTo(() => AddOnesEntity, {
        foreignKey: 'addOnesId',
        onDelete: 'CASCADE',
    })
    addOnes: AddOnesEntity;

    // @Column({
    //     allowNull: false,
    // })
    // attrName: string;

    @Column({
        allowNull: false,
    })
    attrValue: string;
}
