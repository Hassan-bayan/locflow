import { Type } from "class-transformer";
import { IsInt, IsOptional } from "class-validator";
import { PaginationDto } from "../../../../../app/shared/dtos/pagination.dto";


export class PurchaseOrderQueryDto extends PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  clientId?: number;
}