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
import { VendorRatingDetails } from './vendor-rating-detail.entity';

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

    @Column
    averageRating: number;

    @Column
    totalRatings: number;

    @Column
    ratingSum: number;

    @HasMany(() => VendorRatingDetails, {
        foreignKey: 'vendorRatingId',
        as: 'ratings',
    })
    ratings?: VendorRatingDetails[];


    calculateAverage(newRating: number): void {
        this.ratingSum += newRating;
        this.totalRatings += 1;
        this.averageRating = this.ratingSum / this.totalRatings;
    }
}
