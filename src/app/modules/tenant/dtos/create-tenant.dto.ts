import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsEmail, IsPhoneNumber } from 'class-validator';

export class CreateTenantDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Name of entity',
    example: 'Bayantech',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Email',
    example: 'example@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Phone',
    example: '+201030352710',
  })
  @IsNotEmpty()
  @IsPhoneNumber()
  phone: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Address',
    example: 'Cairo, Egypt',
  })
  @IsNotEmpty()
  @IsString()
  address: string;
}
