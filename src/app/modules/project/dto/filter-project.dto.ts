import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsDateString, IsNumber, IsOptional } from "class-validator";
import { PaginationDto } from "src/app/shared/dtos/pagination.dto";

export class ProjectFilterDto extends PaginationDto {
  @ApiProperty()
  @IsOptional()
  @IsNumber()
  clientId?: number;
}

export class ProjectJobsFilterDto extends PaginationDto {
}