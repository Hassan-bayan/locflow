import {
  IsNotEmpty,
  IsDate,
  IsNumber,
  IsString,
  IsOptional,
  Validate,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';

export class CreatNestedTaskDto {

  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

  @IsOptional()
  @IsString()
  readonly description: string;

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
  readonly vendorId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;
}
