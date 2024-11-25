import { BelongsTo, Column, DataType, ForeignKey, Table } from "sequelize-typescript";
import { BaseEntity } from "src/app/shared/classes/base-entity";
import { CustomFieldEntity } from "../../../../app/shared/entities/customFields.entity";


@Table({
    tableName: 'custom-field-values',
    modelName: 'custom-field-values',
    indexes: [],
})
export class CustomFieldValueEntity extends BaseEntity {

    @Column({
        allowNull: false,
    })
    attrValue: string;

    @Column({
        allowNull: false,
    })
    entityId: number;

    @ForeignKey(() => CustomFieldEntity)
    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    customFieldId: number;

    @BelongsTo(() => CustomFieldEntity, {
        foreignKey: 'customFieldId',
        onDelete: 'CASCADE',
    })
    customField: CustomFieldEntity;
}
