import {
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    HasMany,
    Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { VendorEntity } from './vendor.entity';

@Table({
    tableName: 'vendor_ratings',
    modelName: 'vendor_ratings',
})

export class VendorRating extends BaseEntity {

    @ForeignKey(() => VendorEntity)
    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    vendorId: number;

    @BelongsTo(() => VendorEntity, {
        foreignKey: 'vendorId',
        constraints: true,
        as: 'vendor',
    })
    vendor?: VendorEntity;

    @Column({
        allowNull: false,
        type: DataType.INTEGER,
    })
    rating: number;

    @Column({
        allowNull: false,
        type: DataType.STRING,
    })
    comment: string;

    @Column({
        allowNull: false,
        type: DataType.STRING,
    })
    ratedBy: string;

}
