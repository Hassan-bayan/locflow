import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsDateString } from 'class-validator';

export class UserProjectsStatsDto {
  @ApiProperty({
    description: 'User ID to get project statistics for',
    required: true,
    example: 1,
  })
  @IsInt()
  @Type(() => Number)
  userId: number;

  @ApiProperty({
    description: 'Start date for filtering projects by deadline (YYYY-MM-DD)',
    required: false,
    example: '2024-01-01',
  })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({
    description: 'End date for filtering projects by deadline (YYYY-MM-DD)',
    required: false,
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  endDate?: string;
}