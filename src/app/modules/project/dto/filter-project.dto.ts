import { IsNumber, IsOptional } from "class-validator";
import { PaginationDto } from "src/app/shared/dtos/pagination.dto";

export class ProjectFilterDto extends PaginationDto {
  @IsOptional()
  @IsNumber()
  clientId?: number;
}
