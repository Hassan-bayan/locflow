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

  @IsNotEmpty({ message: 'Client ID should not be empty' })
  @IsNumber()
  readonly clientId: number;

  @IsNotEmpty({ message: 'Client office ID should not be empty' })
  @IsNumber()
  readonly clientOfficeId: number;

  @IsNotEmpty({ message: 'Account ID should not be empty' })
  @IsNumber()
  readonly accountId: number;

  @IsNotEmpty({ message: 'Start date should not be empty' })
  @IsDate()
  @Type(() => Date)
  readonly startDate: Date;

  @IsNotEmpty({ message: 'End date should not be empty' })
  @IsDate()
  @Type(() => Date)
  @Validate(IsEndDateAfterStartDate)
  readonly endDate: Date;

  @IsNotEmpty({ message: 'Source language ID should not be empty' })
  @IsNumber()
  readonly sourceLanguageId: number;

  @IsNotEmpty({ message: 'Target language IDs should not be empty' })
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  readonly targetLanguageIds: number[];

  @IsNotEmpty({ message: 'Calculation unit ID should not be empty' })
  @IsNumber()
  readonly calculationUnitId: number;

  @IsNotEmpty({ message: 'Work quantity should not be empty' })
  @IsNumber()
  readonly workQuantity: number;

  @IsOptional()
  @IsString()
  readonly clientService?: string;

  @IsNotEmpty({ message: 'Field should not be empty' })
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
