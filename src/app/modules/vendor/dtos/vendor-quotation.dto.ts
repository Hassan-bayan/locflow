import { IsString, IsOptional, IsEnum, IsNotEmpty } from 'class-validator';
import { QuotationEnum } from '../entities/vendor-quotation.entity'; // ✅ Import the enum
import { ApiProperty } from '@nestjs/swagger';

export class CreateVendorQuotationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  country: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  currency: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  sourceLanguage: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  targetLanguage: string;

  @IsOptional()
  @IsEnum(QuotationEnum) // ✅ Ensure status is an enum, not a string
  status?: QuotationEnum;
}
