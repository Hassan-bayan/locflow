import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateClientOfficeDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Name',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Country',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  countryId?: number;

  @ApiProperty({
    type: Number,
    required: true,
    description: 'ClientId',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  clientId: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Account manager',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  accountManagerId: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Currency',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  currencyId?: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'address',
    example: 'address',
  })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'default',
    example: 'default',
  })
  @IsOptional()
  @IsBoolean()
  default?: boolean;
}
