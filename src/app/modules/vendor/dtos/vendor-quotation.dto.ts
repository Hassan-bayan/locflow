import { IsString, IsOptional, IsEnum } from 'class-validator';
import { QuotationEnum } from '../entities/vendor-quotation.entity'; // ✅ Import the enum

export class CreateVendorQuotationDto {
  @IsString()
  name: string;

  @IsString()
  email: string;

  @IsString()
  country: string;

  @IsString()
  currency: string;

  @IsString()
  sourceLanguage: string;

  @IsString()
  targetLanguage: string;

  @IsOptional()
  @IsEnum(QuotationEnum) // ✅ Ensure status is an enum, not a string
  status?: QuotationEnum;
}
