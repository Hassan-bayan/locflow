import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsOptional } from "class-validator";
import { PaginationDto } from "src/app/shared/dtos/pagination.dto";

export class ProjectFilterDto extends PaginationDto {
  @ApiProperty()
  @IsOptional()
  @IsNumber()
  clientId?: number;
}
