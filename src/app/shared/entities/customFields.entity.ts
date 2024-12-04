import { Column, DataType, HasMany, Table } from "sequelize-typescript";
import { BaseEntity } from "../classes/base-entity";
import { CustomFieldValueEntity } from "../../modules/setting/custom-fields/entities/custom-field-value.entity";


@Table({
    tableName: 'custom-field',
    modelName: 'custom-field',
    indexes: [],
})
export class CustomFieldEntity extends BaseEntity {

    @Column({
        allowNull: false,
    })
    name: string;

    @Column({
        allowNull: false,
    })
    dataType: string;

    @Column({
        allowNull: false,
    })
    modelName: string;

    @Column({
        defaultValue: true,
    })
    isSearchable: boolean;

    @Column({
        type: DataType.ARRAY(DataType.STRING),
        allowNull: true,
    })
    dropDown: string[];

    @HasMany(() => CustomFieldValueEntity, {
        foreignKey: 'customFieldId',
        as: 'customFieldValues',
    })
    customFieldValues: CustomFieldValueEntity[];
    

    static associate() {

        CustomFieldEntity.hasMany(CustomFieldValueEntity, {
            foreignKey: 'customFieldId',
            as: 'customFieldValues',
        });

        CustomFieldValueEntity.belongsTo(CustomFieldEntity, {
            foreignKey: 'customFieldId',
            targetKey: 'id',
            as: 'customField',
        });
    }
}
