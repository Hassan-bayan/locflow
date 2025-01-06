import { PartialType } from '@nestjs/swagger';
import { CreatePaymentMethodDto } from './create-payment-method.dto';
import { IsNumber, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePaymentMethodDto extends PartialType(
  CreatePaymentMethodDto,
) {
  @ApiPropertyOptional({
    description: 'The name of the payment method.',
    example: 'Debit Card',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Indicates whether the payment method is active.',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
