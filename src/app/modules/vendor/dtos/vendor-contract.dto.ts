import { IsDate, IsOptional, IsString } from 'class-validator';

export class CreateVendorContractDto {
  @IsDate()
  contractStartDate: Date;

  @IsOptional()
  @IsDate()
  contractEndDate?: Date;

  @IsOptional()
  @IsString()
  contractStatus?: string;
}
