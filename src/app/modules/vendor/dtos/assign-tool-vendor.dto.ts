import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsString,
  ArrayUnique,
  IsNotEmpty,
  IsNumber,
} from 'class-validator';

export class AssignToolsToVendorDto {
  @ApiProperty()
  @IsArray()
  @IsNotEmpty()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  readonly toolIds: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly vendorId: number;
}
