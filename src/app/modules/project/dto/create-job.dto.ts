import {
  IsNotEmpty,
  IsDate,
  IsNumber,
  IsArray,
  ArrayMinSize,
  IsString,
  IsOptional,
  Validate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';

export class CreateJobDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  readonly startDate: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Validate(IsEndDateAfterStartDate)
  readonly endDate: Date;

  @IsNotEmpty()
  @IsNumber()
  readonly projectId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly serviceId: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  readonly targetLanguageIds: number[];

  @IsNotEmpty()
  @IsNumber()
  readonly sourceLanguageId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;

  @IsOptional()
  @IsString()
  readonly jobInstructions?: string;
}
