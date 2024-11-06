import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { SourceEnum } from '../enums/source.enum';

export class CreateClientDto {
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
    type: Boolean,
    required: true,
    description: 'Client type Company or individual',
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  individual: boolean;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Country',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  countryId?: number;

  // @ApiProperty({
  //   type: Number,
  //   required: false,
  //   description: 'Currency',
  //   example: 1,
  // })
  // @IsOptional()
  // @IsNumber()
  // currencyId?: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Lead Source',
    example: 1,
  })
  @IsOptional()
  @IsEnum(SourceEnum)
  source?: SourceEnum;

  @ApiProperty({
    type: String,
    required: false,
    description: 'note',
    example: 'note for client',
  })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Tax Number',
    example: '123',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  taxNo?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Tax Number 2',
    example: '123',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  taxNo2?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Client Email',
    example: 'client@email.com',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Client Contact Number',
    example: '',
  })
  @IsNotEmpty()
  @IsString()
  @IsOptional()
  contactNumber?: string;
}
