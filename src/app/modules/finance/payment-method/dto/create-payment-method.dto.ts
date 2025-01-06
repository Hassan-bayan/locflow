import {
  IsNumber,
  IsNotEmpty,
  IsString,
  IsBoolean,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePaymentMethodDto {
  @ApiProperty({
    description: 'The name of the payment method.',
    example: 'Credit Card',
  })
  @IsString()
  @IsNotEmpty({ message: 'Name must not be empty.' })
  name: string;

  @ApiProperty({
    description: 'Indicates whether the payment method is active.',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean = false;
}
