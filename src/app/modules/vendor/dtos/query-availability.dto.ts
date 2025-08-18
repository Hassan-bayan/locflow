// src/availability/dto/query-availability.dto.ts
import {
  IsDateString,
  IsOptional,
  IsEnum,
  Matches,
  IsString,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AvailabilityStatus } from './create-availability.dto';

export class QueryAvailabilityDto {
  @ApiProperty({ example: '2025-08-01', required: false })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiProperty({ example: '2025-08-31', required: false })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiProperty({
    enum: AvailabilityStatus,
    required: false,
    description: 'Filter by specific status',
  })
  @IsOptional()
  @IsEnum(AvailabilityStatus)
  status?: AvailabilityStatus;

  @ApiProperty({ example: '09:00:00', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  timeFrom?: string;

  @ApiProperty({ example: '17:00:00', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  timeTo?: string;
}
