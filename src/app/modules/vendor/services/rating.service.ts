import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { VendorRating } from '../entities/vendor-rating.entity';
import { VendorRatingRepository } from '../repositories/rating.repository';
import { Sequelize } from 'sequelize-typescript';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { AddVendorRatingDto } from '../dtos/add-vendor-rating.dto';
import { VendorService } from '../vendor.service';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { UpdateVendorRatingDto } from '../dtos/update-vendor-rating.dto';

@Injectable()
export class VendorRatingService extends BaseService {

    constructor(
        private readonly vendorRatingRepository: VendorRatingRepository,
        private readonly vendorService: VendorService,
        private readonly sequelize: Sequelize,
    ) {
        super(vendorRatingRepository);
    }

    private async validate(
        currentUser: CurrentUserDto,
        addRatingDto: AddVendorRatingDto
    ) {
        await this.vendorService.findOneById(
            currentUser,
            addRatingDto.vendorId,
        );
    }


    async addRating(currentUser: CurrentUserDto, addRatingDto: AddVendorRatingDto) {
        return this.sequelize.transaction(async (transaction) => {
            const { rating, vendorId, comment } = addRatingDto;

            await this.validate(currentUser, addRatingDto);

            await VendorRating.create(
                {
                    vendorId: vendorId,
                    rating: rating,
                    ratedBy: currentUser.email,
                    comment: comment,
                },
                { transaction }
            );

            return {
                success: true,
                message: 'Rating added successfully',
            };
        });
    }

    async delete(user: CurrentUserDto, uuid: string): Promise<void> {
        const result = await this.vendorRatingRepository.delete({
            uuid,
        });

        if (!result) {
            throw new NotFoundException();
        }
    }



    // async update(user: CurrentUserDto, uuid: string, updateVendorDto: UpdateVendorRatingDto) {
    //     return this.sequelize.transaction(async (transaction) => {
    //         const ratingDetail = await VendorRatingDetails.findOne({
    //             where: { uuid },
    //             transaction,
    //         });

    //         if (!ratingDetail) {
    //             throw new Error('Rating detail not found');
    //         }

    //         const vendorRating = await VendorRating.findOne({
    //             where: { id: ratingDetail.vendorRatingId },
    //             transaction,
    //         });

    //         if (!vendorRating) {
    //             throw new Error('Vendor rating not found');
    //         }

    //         vendorRating.ratingSum -= ratingDetail.rating;

    //         ratingDetail.rating = updateVendorDto.rating;
    //         ratingDetail.comment = updateVendorDto.comment;
    //         await ratingDetail.save({ transaction });

    //         vendorRating.ratingSum += updateVendorDto.rating;
    //         vendorRating.averageRating = vendorRating.totalRatings > 0
    //             ? vendorRating.ratingSum / vendorRating.totalRatings
    //             : 0;

    //         await vendorRating.save({ transaction });

    //         return {
    //             success: true,
    //             message: 'Updated successfully',
    //             data: {
    //                 averageRating: vendorRating.averageRating,
    //                 totalRatings: vendorRating.totalRatings,
    //             },
    //         };
    //     });
    // }

    async update(
        uuid: string,
        updateVendorDto: UpdateVendorRatingDto,
      ) {
        const vendorRate = await this.vendorRatingRepository.findOneBy(
          { uuid },
          { tracking: true },
        );
    
        if (!vendorRate) {
          throw new NotFoundException('Price Rate not found');
        }
    
        // await this.validate(currentUser, updateVendorDto);
        Object.assign(vendorRate, updateVendorDto);
        return await this.vendorRatingRepository.save(vendorRate);
      }

    async findAllReview(vendorId: number) {

        return await this.vendorRatingRepository.findAll({
            where: {
                vendorId,
            },
        });
    }







}
