import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsDate,
  Validate,
  IsArray,
  ArrayNotEmpty,
} from 'class-validator';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';

export class CreateProjectDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly specializationId?: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly accountId?: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly primaryPMId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly clientOfficeId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly secondaryPMId?: number;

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
  readonly deadline: Date;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly description?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly clientNote?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly internalNote?: string;

  @ApiProperty({ type: [Number], required: false })
  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  readonly userIds?: number[];
}
