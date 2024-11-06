import {
  IsNotEmpty,
  IsDecimal,
  IsDate,
  IsOptional,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

export class CreateCurrencyExchangeHistoryDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Exchange Rate of specific currency',
    example: '1.000',
  })
  @IsNotEmpty()
  @IsDecimal({ decimal_digits: '3' })
  exchangeRate: string;

  @ApiProperty({
    type: Date,
    required: true,
    description: 'Date from',
    example: '2000-05-23',
  })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  from: Date;

  @ApiProperty({
    type: Date,
    required: false,
    description: 'Date to',
    example: '2000-05-23',
  })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  to?: Date;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Orign Details',
    example: '',
  })
  @IsOptional()
  @IsString()
  orignDetails?: string;

  @ApiProperty({
    type: Date,
    required: true,
    description: 'Date of publication',
    example: '2000-05-23',
  })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  publicationDate: Date;
}
