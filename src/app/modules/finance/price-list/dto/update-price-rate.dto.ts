import { PartialType } from '@nestjs/swagger';
import { CreatePriceRateDto } from './create-price-rate.dto';
import { IsNotEmpty, IsNumber } from 'class-validator';

export class UpdatePriceRateDto extends PartialType(CreatePriceRateDto) {
  @IsNumber()
  @IsNotEmpty()
  readonly priceListId: number;
}
