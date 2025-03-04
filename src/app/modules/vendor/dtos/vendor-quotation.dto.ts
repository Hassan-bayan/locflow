import { IsNumber, IsString, IsDate, IsOptional, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateVendorQuotationDto {
  @IsNumber()
  @Type(() => Number)
  vendorId: number;

  @IsString()
  email: string;

  @IsOptional()
  @IsString()
  study?: string;

  @IsOptional()
  @IsArray()
  @Type(() => Number) // Ensure tools are numbers (IDs of LookupEntity)
  tools?: number[];

  @IsDate()
  @Type(() => Date)
  quotationStartDate: Date;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  quotationEndDate?: Date;

  @IsOptional()
  @IsString()
  quotationStatus?: string;
}
