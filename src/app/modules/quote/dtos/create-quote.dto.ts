import {
  IsArray,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Validate,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';

export class CreateQuoteDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsNumber()
  readonly clientId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly clientOfficeId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly accountId: number;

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
  readonly sourceLanguageId: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  readonly targetLanguageIds: number[];

  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;

  @IsOptional()
  @IsString()
  readonly clientService?: string;

  @IsNotEmpty()
  @IsString()
  readonly field: string;

  @IsNotEmpty()
  @IsString()
  readonly instructions: string;

  @IsOptional()
  @IsString()
  readonly status?: string;

  @IsOptional()
  @IsString()
  readonly cancelReason?: string;
}
