import { IsDecimal, IsNotEmpty, IsNumber, IsOptional } from 'class-validator';

export class CreatePriceRateDto {
  @IsNumber()
  @IsNotEmpty()
  readonly priceListId: number;

  @IsNumber()
  @IsNotEmpty()
  readonly workUnitId: number;

  @IsNumber()
  @IsNotEmpty()
  readonly sourceLanguageId: number;

  @IsNumber()
  @IsNotEmpty()
  readonly targetLanguageId: number;

  @IsNumber()
  @IsNotEmpty()
  readonly serviceId: number;

  @IsNumber()
  @IsOptional()
  readonly specializationId?: number;

  @IsNumber()
  @IsOptional()
  readonly accountId?: number;

  @IsDecimal({
    decimal_digits: '2',
  })
  @IsNotEmpty()
  readonly unitPrice: string;
}
