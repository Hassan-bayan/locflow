import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreatePriceListDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNumber()
  @IsNotEmpty()
  currencyId: number;

  @IsNumber()
  @IsNotEmpty()
  priceListableId: number;

  @IsNotEmpty()
  @IsString()
  @IsIn(['client', 'vendor', 'company'])
  priceListableType: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
