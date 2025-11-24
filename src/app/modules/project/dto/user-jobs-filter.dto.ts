
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt } from 'class-validator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

export class UserJobsFilterDto extends PaginationDto {
  @ApiProperty({
    description: 'User ID to filter jobs by',
    required: true,
    example: 1,
  })
  @IsInt()
  @Type(() => Number)
  userId: number;
}