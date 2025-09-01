import { ApiProperty, OmitType, PartialType } from '@nestjs/swagger';
import { CreateVendorDto } from './create-vendor.dto';
import { CreateUserDto } from '../../user/dtos/create-user.dto';
import {
  IsArray,
  isArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { VendorStatusEnum } from '../enums/vendor-status.enum';
import { Type } from 'class-transformer';
import { UpdateNestedCustomFieldValueDto } from '../../setting/custom-fields/dto/update-nested-custom-field.dto';

export class UpdateVendorDto extends OmitType(CreateUserDto, [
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
  @IsOptional()
  @IsEnum(VendorTypeEnum)
  readonly type: VendorTypeEnum;

  @ApiProperty()
  @IsOptional()
  readonly contactNumber: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly note: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly position?: string;

  @ApiProperty()
  @IsOptional()
  @IsEnum(VendorStatusEnum)
  readonly status?: VendorStatusEnum;

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Custom Field Values with ID',
    example: [
      { id: '1', attrValue: 'Updated Value1' },
      { id: '2', attrValue: 'Updated Value2' },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateNestedCustomFieldValueDto)
  customFieldValues?: UpdateNestedCustomFieldValueDto[];
}
