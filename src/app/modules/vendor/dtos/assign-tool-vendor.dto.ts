import {
  IsArray,
  IsString,
  ArrayUnique,
  IsNotEmpty,
  IsNumber,
} from 'class-validator';

export class AssignToolsToVendorDto {
  @IsArray()
  @IsNotEmpty()
  @ArrayUnique()
  @IsNumber({}, { each: true })
  readonly toolIds: number[];

  @IsNotEmpty()
  @IsNumber()
  readonly vendorId: number;
}
