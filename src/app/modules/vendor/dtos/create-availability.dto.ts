// src/availability/dto/create-availability.dto.ts
import {
  IsEnum,
  IsDateString,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum AvailabilityStatus {
  AVAILABLE = 'available',
  BUSY = 'busy',
  DAY_OFF = 'day_off',
}

export class CreateAvailabilityDto {
  @ApiProperty({ example: '2025-08-20' })
  @IsDateString()
  date: string;

  @ApiProperty({
    enum: AvailabilityStatus,
    example: AvailabilityStatus.BUSY,
    description: 'Status of availability for the date/time',
  })
  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;

  @ApiProperty({
    example: '10:00:00',
    required: false,
    description: 'Start time (required for busy status, ignored for day_off)',
  })
  @ValidateIf((o) => o.status === AvailabilityStatus.BUSY)
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'startTime must be in HH:MM:SS format',
  })
  startTime?: string;

  @ApiProperty({
    example: '13:00:00',
    required: false,
    description: 'End time (required for busy status, ignored for day_off)',
  })
  @ValidateIf((o) => o.status === AvailabilityStatus.BUSY)
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'endTime must be in HH:MM:SS format',
  })
  endTime?: string;

  @ApiProperty({ example: 'Client meeting', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
