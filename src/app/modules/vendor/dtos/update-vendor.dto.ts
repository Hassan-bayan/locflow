import { ApiProperty, OmitType } from '@nestjs/swagger';
import { CreateUserDto } from '../../user/dtos/create-user.dto';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { VendorStatusEnum } from '../enums/vendor-status.enum';
import { Type } from 'class-transformer';
import { UpdateNestedCustomFieldValueDto } from '../../setting/custom-fields/dto/update-nested-custom-field.dto';
import { BankDetailsDto } from './bank-details.dto';

export class UpdateVendorDto extends OmitType(CreateUserDto, [
  'password',
  'roleId',
] as const) {
  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly name?: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly countryId?: number;

  @ApiProperty()
  @IsOptional()
  @IsEnum(VendorTypeEnum)
  readonly type?: VendorTypeEnum;

  @ApiProperty()
  @IsOptional()
  readonly contactNumber?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly note?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly paymentTerms?: string;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  readonly languages?: string[];

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  readonly agreedToTermsAndNDA?: boolean;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  readonly isoCompliance?: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly position?: string;

  @ApiProperty()
  @IsOptional()
  @IsEnum(VendorStatusEnum)
  readonly status?: VendorStatusEnum;

  @ApiProperty({
    type: BankDetailsDto,
    required: false,
    description: 'Bank details for vendor payments',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankDetailsDto)
  readonly bankDetails?: BankDetailsDto;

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
