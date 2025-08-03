import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { CreateUserDto } from '../../user/dtos/create-user.dto';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { OmitType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CustomFieldValueDto } from '../../setting/custom-fields/dto/custom-field.dto';

export class CreateVendorDto extends OmitType(CreateUserDto, [
  'password',
  'roleId',
] as const) {
  
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly countryId?: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(VendorTypeEnum)
  readonly type: VendorTypeEnum;

  @ApiProperty()
  @IsOptional()
  readonly contactNumber: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly note: string;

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
