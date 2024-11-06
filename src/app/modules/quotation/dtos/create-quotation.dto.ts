import {
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';
import { QuotationStatusEnum } from '../enums/quotation.enum';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';

export class CreateQuotationDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsNotEmpty()
  @IsNumber()
  readonly serviceId: number;

  @IsOptional()
  @IsNumber()
  readonly specializationId?: number;

  @IsNotEmpty()
  @IsNumber()
  readonly primaryPMId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly clientId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly sourceLanguageId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly targetLanguageId: number;

  @IsOptional()
  @IsEnum(QuotationStatusEnum)
  readonly status?: QuotationStatusEnum;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  readonly quotationDate: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  readonly validUntil?: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  readonly startDate?: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Validate(IsEndDateAfterStartDate)
  readonly endDate?: Date;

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
