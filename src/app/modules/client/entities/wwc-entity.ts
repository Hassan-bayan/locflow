import { Table, Column, Model, DataType, ForeignKey, BelongsTo } from 'sequelize-typescript';
import { BaseEntity } from '../../../../app/shared/classes/base-entity';
import { ClientOfficeEntity } from './client-office.entity';

@Table({
    tableName: 'wwc',
    modelName: 'wwc',
    indexes: [],
})


export class WWCEntity extends BaseEntity {

    @Column({
        allowNull: false,
    })
    name: string;

    @ForeignKey(() => ClientOfficeEntity)
    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    clientOfficeId: number;

    @BelongsTo(() => ClientOfficeEntity, {
        foreignKey: 'clientOfficeId',
        onDelete: 'CASCADE',
    })
    client: ClientOfficeEntity;

    @Column({
        type: DataType.FLOAT,
        allowNull: false,
    })
    weight: number;
}

