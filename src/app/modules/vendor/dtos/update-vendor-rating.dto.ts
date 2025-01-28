import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsString, Min, Max, IsOptional } from 'class-validator';

export class UpdateVendorRatingDto {
    @ApiProperty({
        description: 'Updated rating for the vendor',
        example: 4,
        minimum: 0,
        maximum: 5,
    })
    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(5)
    readonly rating?: number;

    @ApiProperty({
        description: 'Updated comment for the vendor rating',
        example: 'Great service!',
    })
    @IsOptional()
    @IsString()
    readonly comment?: string;
}
