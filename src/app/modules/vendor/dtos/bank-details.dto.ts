import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class BankDetailsDto {
  @ApiProperty({
    description: 'Full name of the account holder (same as vendor name)',
    example: 'John Doe',
  })
  @IsOptional()
  @IsString()
  fullName?: string;

  @ApiProperty({
    description: 'Name of the bank',
    example: 'ABC Bank',
  })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiProperty({
    description: 'Payment method type',
    example: 'Bank Transfer',
  })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiProperty({
    description: 'Bank account number',
    example: '1234567890',
  })
  @IsOptional()
  @IsString()
  accountNumber?: string;
}
