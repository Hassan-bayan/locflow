import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsNumber, IsOptional } from "class-validator";
import { PaginationDto } from "src/app/shared/dtos/pagination.dto";

export class ProjectFilterDto extends PaginationDto {
  @ApiProperty()
  @IsOptional()
  @IsNumber()
  clientId?: number;
}

export class ProjectJobsFilterDto {
  @ApiPropertyOptional({ description: 'Filter by start date (YYYY-MM-DD)', type: String, example: '2025-09-08' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'Filter by end date (YYYY-MM-DD)', type: String, example: '2025-09-08' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Source language ID', type: Number, example: 1 })
  @IsOptional()
  @IsNumber()
  sourceLanguageId?: number;

  @ApiPropertyOptional({ description: 'Target language ID', type: Number, example: 2 })
  @IsOptional()
  @IsNumber()
  targetLanguageId?: number;
}