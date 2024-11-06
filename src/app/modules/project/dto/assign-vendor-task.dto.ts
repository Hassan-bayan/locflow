import { IsNotEmpty, IsNumber } from 'class-validator';

export class AssignVendorTaskDto {
  @IsNotEmpty()
  @IsNumber()
  readonly vendorId: number;
}
