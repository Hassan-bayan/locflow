import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, ArrayNotEmpty, IsNumber, ValidateNested } from 'class-validator';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateTaskStatusDto {
  @ApiProperty({ example: 'Ready', description: 'The unique name of the status' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 2,
    description: 'The order of the status (higher numbers appear later)',
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number;

  @ApiProperty({
    example: 1,
    description: 'Task id',
    required: true,
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  projectId?: number;
}

export class SortStatusesDto {
  @ApiProperty({
    example: [3, 1, 2],
    description: 'Array of status IDs in the desired order',
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  ids: number[];
}
export class VendorProposalDto {
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    description: 'Vendor ID',
    type: Number,
    example: 1,
  })
  vendorId: number;

  @ApiProperty({
    example: 100,
    description: 'Unit Price for this vendor',
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  unitPrice?: number;

  @ApiProperty({
    required: false,
    description: 'Currency ID for this vendor',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  currencyId?: number;
}

export class SendProposalDto {
  @IsNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => VendorProposalDto)
  @ApiProperty({
    description: 'List of vendors with their respective pricing',
    type: [VendorProposalDto],
    example: [
      { vendorId: 1, unitPrice: 100, currencyId: 2 },
      { vendorId: 3, unitPrice: 150, currencyId: 1 }
    ],
  })
  vendors: VendorProposalDto[];
}

export class UpdateVendorProposalDto {
  @IsNotEmpty()
  @IsNumber()
  @ApiProperty({
    description: 'Vendor ID to update',
    type: Number,
    example: 1,
  })
  vendorId: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @ApiProperty({
    example: 120,
    description: 'New unit price for this vendor',
    required: false,
  })
  unitPrice?: number;

  @IsOptional()
  @IsNumber()
  @ApiProperty({
    required: false,
    description: 'New currency ID for this vendor',
    example: 2,
  })
  currencyId?: number;
}

export class UpdateProposalDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdateVendorProposalDto)
  @ApiProperty({
    description: 'List of vendor proposals to update',
    type: [UpdateVendorProposalDto],
    example: [
      { vendorId: 1, unitPrice: 120 },
      { vendorId: 3, currencyId: 2 }
    ],
    required: false,
  })
  vendors?: UpdateVendorProposalDto[];
}

