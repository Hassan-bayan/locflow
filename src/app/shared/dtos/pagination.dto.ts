import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  Min,
  IsOptional,
  IsString,
  IsIn,
  IsNotEmpty,
  ValidateNested,
  Max,
  ValidateIf,
  IsArray,
} from 'class-validator';

export class Filter {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Field name',
    example: 'active',
  })
  @IsNotEmpty()
  field: string;

  @ApiProperty({
    type: String || Number || Boolean || Date,
    required: true,
    description: 'Field value',
    example: false,
  })
  @IsNotEmpty()
  value: any;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Operator to apply',
    example: 'equals',
  })
  @IsOptional()
  @IsIn([
    'equals',
    'contains',
    'greaterThan',
    'lessThan',
    'greaterThanOrEqual',
    'lessThanOrEqual',
    'dateEquals',
    'exactMatch',
  ])
  operator?: string;
}

export class PaginationDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Page number',
    example: 1,
  })
  @IsInt()
  @Min(1)
  readonly page: number;

  @ApiProperty({
    type: Number,
    required: true,
    description: 'Limit number',
    example: 25,
  })
  @IsInt()
  @Min(1)
  @Max(100)
  readonly limit: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Keyword to search about',
    example: 'Doe',
  })
  @IsOptional()
  @IsString()
  readonly search?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Name of column to search in',
    example: 'email',
  })
  @ValidateIf((opt) => opt.search != null)
  @IsString()
  readonly searchBy?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Name of column to order by',
    example: 'id',
  })
  @IsOptional()
  @IsString()
  readonly orderBy?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Order ASC OR DESC',
    example: 'ASC',
  })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  readonly order?: 'ASC' | 'DESC';

  @ApiProperty({
    type: Array<Filter>,
    required: false,
    description: 'Filter by any field and value',
    example: [{}],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Filter)
  filters: Filter[] = [];
}
