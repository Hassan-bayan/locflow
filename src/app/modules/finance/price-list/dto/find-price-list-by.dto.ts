import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class FindPriceListByDto {
  @IsNumber()
  @IsNotEmpty()
  readonly priceListableId: number;

  @IsNotEmpty()
  @IsString()
  @IsIn(['client', 'vendor', 'company'])
  readonly priceListableType: string;

  @IsNumber()
  @IsOptional()
  readonly workUnitId: number;

  @IsNumber()
  @IsOptional()
  readonly sourceLanguageId: number;

  @IsNumber()
  @IsOptional()
  readonly targetLanguageId: number;

  @IsNumber()
  @IsOptional()
  readonly serviceId?: number;

  @IsNumber()
  @IsOptional()
  readonly specializationId?: number;

  @IsNumber()
  @IsOptional()
  readonly accountId?: number;
}
