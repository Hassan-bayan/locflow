import {
  IsNotEmpty,
  IsDate,
  IsNumber,
  IsArray,
  ArrayMinSize,
  IsString,
  IsOptional,
  Validate,
  ValidateNested,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';
import { ApiProperty } from '@nestjs/swagger';

class UserWithRoleDto {
  @IsInt()
  userId: number;

  @IsOptional()
  @IsString()
  role?: string;
}

export class CustomPriceDto {
  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsNumber()
  readonly price: number;

  @ApiProperty({ required: true })
  @IsNotEmpty()
  @IsNumber()
  readonly currencyId: number;
}

export class CreateJobDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  readonly startDate: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Validate(IsEndDateAfterStartDate)
  readonly endDate: Date;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly clientService?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly projectId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly serviceId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  readonly targetLanguageIds: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly sourceLanguageId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly jobInstructions?: string;

  @ApiProperty({ type: [UserWithRoleDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserWithRoleDto)
  readonly users?: UserWithRoleDto[];

  @ApiProperty({ type: [Number], required: false, description: 'IDs of lookups to link to the job' })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  readonly lookupIds?: number[];

  @ApiProperty({ type: CustomPriceDto, required: false })
  @IsOptional()
  @ValidateNested()
  @Type(() => CustomPriceDto)
  readonly customTotalPrice?: CustomPriceDto;
}
