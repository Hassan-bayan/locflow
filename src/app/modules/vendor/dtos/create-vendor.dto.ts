import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { CreateUserDto } from '../../user/dtos/create-user.dto';
import { VendorTypeEnum } from '../enums/vendor-type.enum';
import { OmitType } from '@nestjs/mapped-types';

export class CreateVendorDto extends OmitType(CreateUserDto, [
  'password',
  'role',
] as const) {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsOptional()
  @IsNumber()
  readonly countryId?: number;

  @IsNotEmpty()
  @IsEnum(VendorTypeEnum)
  readonly type: VendorTypeEnum;

  @IsOptional()
  readonly contactNumber: number;

  @IsOptional()
  @IsString()
  readonly note: string;
}
