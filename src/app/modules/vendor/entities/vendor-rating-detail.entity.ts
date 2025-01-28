import {
    BelongsTo,
    Column,
    DataType,
    ForeignKey,
    Table,
} from 'sequelize-typescript';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { VendorRating } from './vendor-rating.entity';

@Table({
    tableName: 'vendor_rating_details',
    modelName: 'vendor_rating_details',
})

export class VendorRatingDetails extends BaseEntity {

    @ForeignKey(() => VendorRating)
    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    vendorRatingId: number;

    @BelongsTo(() => VendorRating, {
        foreignKey: 'vendorRatingId',
        as: 'vendorRating',
    })
    vendorRating?: VendorRating;

    @Column({
        allowNull: false,
        type: DataType.INTEGER,
    })
    rating: number;

    @Column({
        allowNull: false,
        type: DataType.CHAR,
    })
    comment: string;

    @Column({
        allowNull: false,
        type: DataType.BIGINT,
    })
    ratedBy: number;
}
