import { IsNumber, IsNotEmpty, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateVendorPaymentMethodDto {
  @ApiProperty({
    description: 'The ID of the vendor.',
    example: 10,
  })
  @IsNumber()
  @IsNotEmpty()
  vendorId: number;

  @ApiProperty({
    description: 'The ID of the payment method.',
    example: 100,
  })
  @IsNumber()
  @IsNotEmpty()
  paymentMethodId: number;

  @ApiProperty({
    description: 'Additional details for the payment method.',
    required: false,
  })
  @IsNotEmpty()
  @IsObject()
  details?: object;
}
