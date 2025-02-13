import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Query } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { VendorRatingService } from "../services/rating.service";
import { GetUser } from "../../../../app/shared/decorators/user.decorator";
import { CurrentUserDto } from "../../../../app/shared/dtos/current-user.dto";
import { AddVendorRatingDto } from "../dtos/add-vendor-rating.dto";
import { UpdateVendorRatingDto } from "../dtos/update-vendor-rating.dto";



@ApiTags('vendors')
@Controller('vendor-rating')
export class VendorRatingController {
    constructor(private readonly vendorRatingService: VendorRatingService) { }

    @Post()
    async addRating(
        @GetUser() currentUser: CurrentUserDto,
        @Body() addRatingDto: AddVendorRatingDto) {
        return await this.vendorRatingService.addRating(currentUser, addRatingDto);
    }

    @Put(':uuid')
    async update(
        @GetUser('tenantId') user: CurrentUserDto,
        @Param('uuid') uuid: string,
        @Body() updateVendorDto: UpdateVendorRatingDto,
    ) {
        return await this.vendorRatingService.update(uuid, updateVendorDto);
    }

    @Delete(':uuid')
    async remove(
        @GetUser('tenantId') user: CurrentUserDto,
        @Param('uuid') uuid: string,
    ) {
        return await this.vendorRatingService.delete(user, uuid);
    }

    @Get(':vendorId')
    async findAll(
        @Param('vendorId', new ParseIntPipe()) vendorId: number,
    ) {
        return await this.vendorRatingService.findAllReview(vendorId);
    }

}