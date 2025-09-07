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
import { CreateUserDto } from '../../user/dtos/create-user.dto';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { VendorStatusEnum } from '../enums/vendor-status.enum';
import { OmitType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { CustomFieldValueDto } from '../../setting/custom-fields/dto/custom-field.dto';
import { BankDetailsDto } from './bank-details.dto';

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
