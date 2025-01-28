import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { VendorRating } from "../entities/vendor-rating.entity";
import { BaseRepository } from "../../../../app/shared/classes/base-repository";


@Injectable()
export class VendorRatingRepository extends BaseRepository<VendorRating> {
  constructor(
    @InjectModel(VendorRating)
    private readonly ratingModel: typeof VendorRating,
  ) {
    super(ratingModel);
  }
}
