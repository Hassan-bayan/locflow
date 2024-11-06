import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { LookupTypeEnum } from '../enums/lookup.enum';

export class CreateLookupDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Name of entity',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Type of entity',
    example: LookupTypeEnum.COUNTRY,
  })
  @IsEnum(LookupTypeEnum)
  @IsNotEmpty()
  readonly lookupType: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'State of entity',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  readonly active?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Is this default entity',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  readonly default?: boolean;
}
