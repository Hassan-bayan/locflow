import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateWWC } from './create-wwc.dto';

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

  @ApiProperty({
    type: Array,
    required: false,
    description: 'WWC',
    example: [
      {
        name: 'Word - New',
        weight: '100%',
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateWWC)
  wwc?: CreateWWC[];

}
