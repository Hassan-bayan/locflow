import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, Min, Max, IsString } from "class-validator";


export class AddVendorRatingDto {
   @ApiProperty()
   @IsNotEmpty()
   @IsNumber()
   readonly vendorId: number;

   @ApiProperty()
   @IsNotEmpty()
   @Min(0)
   @Max(5)
   @IsNumber()
   readonly rating: number;

   @ApiProperty()
   @IsNotEmpty()
   @IsString()
   readonly comment: string;
}