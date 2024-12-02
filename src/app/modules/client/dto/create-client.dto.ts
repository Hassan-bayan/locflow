import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { SourceEnum } from '../enums/source.enum';
import { Type } from 'class-transformer';
import { AddOnesDto } from '../../../../app/shared/dtos/add-ones.dto';
import { CreateNestedClientOfficeDto } from './create-nested-client-office.dto';
import { CustomFieldValueDto } from '../../setting/custom-fields/dto/custom-field.dto';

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

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Additional AddOnes',
    example: [
      { entityType: 'client', attrName: 'customField1', entityId: 1 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddOnesDto)
  addOnes?: AddOnesDto[];

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Client Offices',
    example: [
      {
        name: 'Main Office',
        countryId: 1,
        address: '123 Street Name',
        default: true,
      },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateNestedClientOfficeDto)
  clientOffices?: CreateNestedClientOfficeDto[];

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Custom Field Values',
    example: [
      { attrValue: 'Value1', customFieldId: 1 },
      { attrValue: 'Value2', customFieldId: 2 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldValueDto)
  customFieldValues?: CustomFieldValueDto[];
  
}
