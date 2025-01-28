import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { VendorRating } from '../entities/vendor-rating.entity';
import { VendorRatingRepository } from '../repositories/rating.repository';
import { Sequelize } from 'sequelize-typescript';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { AddVendorRatingDto } from '../dtos/add-vendor-rating.dto';
import { VendorService } from '../vendor.service';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { VendorEntity } from '../entities/vendor.entity';
import { VendorRatingDetails } from '../entities/vendor-rating-detail.entity';
import { UpdateVendorRatingDto } from '../dtos/update-vendor-rating.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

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
            const { rating, vendorId } = addRatingDto;

            await this.validate(currentUser, addRatingDto);

            let vendorRating = await VendorRating.findOne({
                where: { vendorId: vendorId },
                transaction,
            });

            if (!vendorRating) {
                vendorRating = await this.vendorRatingRepository.create(
                    {
                        vendorId: vendorId,
                        averageRating: 0,
                        totalRatings: 0,
                        ratingSum: 0,
                    },
                    { transaction }
                );
            }

            await VendorRatingDetails.create(
                {
                    vendorRatingId: vendorRating.id,
                    rating: rating,
                    ratedBy: currentUser.userId,
                    comment: addRatingDto.comment,
                },
                { transaction }
            );

            vendorRating.ratingSum += rating;
            vendorRating.totalRatings += 1;
            vendorRating.averageRating = vendorRating.ratingSum / vendorRating.totalRatings;

            await vendorRating.save({ transaction });

            return {
                success: true,
                message: 'Rating added successfully',
                data: {
                    averageRating: vendorRating.averageRating,
                    totalRatings: vendorRating.totalRatings,
                    individualRating: rating,
                },
            };
        });
    }

    async deleteVendorRatingDetail(uuid: string) {
        return this.sequelize.transaction(async (transaction) => {
            const ratingDetail = await VendorRatingDetails.findOne({
                where: { uuid },
                transaction,
            });
    
            if (!ratingDetail) {
                throw new Error('Rating detail not found');
            }
    
            const vendorRating = await VendorRating.findOne({
                where: { id: ratingDetail.vendorRatingId },
                transaction,
            });
    
            if (!vendorRating) {
                throw new Error('Vendor rating not found');
            }
    
            vendorRating.ratingSum -= ratingDetail.rating;
            vendorRating.totalRatings -= 1;
            vendorRating.averageRating =
                vendorRating.totalRatings > 0
                    ? vendorRating.ratingSum / vendorRating.totalRatings
                    : 0;
    
            await vendorRating.save({ transaction });
    
            await VendorRatingDetails.destroy({
                where: { uuid },
                transaction,
            });
    
            return {
                success: true,
                message: 'Rating detail deleted and vendor rating updated successfully',
                data: {
                    averageRating: vendorRating.averageRating,
                    totalRatings: vendorRating.totalRatings,
                },
            };
        });
    }
    
    async update(user: CurrentUserDto, uuid: string, updateVendorDto: UpdateVendorRatingDto) {
        return this.sequelize.transaction(async (transaction) => {
            const ratingDetail = await VendorRatingDetails.findOne({
                where: { uuid },
                transaction,
            });
    
            if (!ratingDetail) {
                throw new Error('Rating detail not found');
            }
    
            const vendorRating = await VendorRating.findOne({
                where: { id: ratingDetail.vendorRatingId },
                transaction,
            });
    
            if (!vendorRating) {
                throw new Error('Vendor rating not found');
            }
    
            vendorRating.ratingSum -= ratingDetail.rating;
    
            ratingDetail.rating = updateVendorDto.rating;
            ratingDetail.comment = updateVendorDto.comment;
            await ratingDetail.save({ transaction });
    
            vendorRating.ratingSum += updateVendorDto.rating;
            vendorRating.averageRating = vendorRating.totalRatings > 0
                ? vendorRating.ratingSum / vendorRating.totalRatings
                : 0;
    
            await vendorRating.save({ transaction });
    
            return {
                success: true,
                message: 'Updated successfully',
                data: {
                    averageRating: vendorRating.averageRating,
                    totalRatings: vendorRating.totalRatings,
                },
            };
        });
    }
    

      async findAllReview( vendorId: number) {
    
        return await this.vendorRatingRepository.findAll({
            where: {
                vendorId,
            },
            include:[{association: 'ratings', attributes:['id','uuid','rating','comment']}]
        });
      }
    
    





}
