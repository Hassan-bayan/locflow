import { IsDate, IsOptional, IsString, IsEmail, IsNumber, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { CreateEducationDto } from './create-education.dto';
import { CreateFieldDto } from './create-field.dto';

export class CreateVendorContractDto {
  @IsNumber()
  vendorId: number;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  study?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateEducationDto)
  education?: CreateEducationDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateFieldDto)
  field?: CreateFieldDto[];

  @IsArray()
  @IsOptional()
  @IsString({ each: true })
  tools?: string[];

  @IsDate()
  contractStartDate: Date;

  @IsOptional()
  @IsDate()
  contractEndDate?: Date;

  @IsOptional()
  @IsString()
  contractStatus?: string;
}
