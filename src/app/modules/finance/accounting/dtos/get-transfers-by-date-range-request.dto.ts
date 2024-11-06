import { IsNotEmpty, IsString } from 'class-validator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

export class GetTransfersByDateRangeRequestDto extends PaginationDto {
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @IsString()
  @IsNotEmpty()
  endDate: string;
}
