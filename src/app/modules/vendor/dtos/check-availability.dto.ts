import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString, Matches } from 'class-validator';

export class CheckAvailabilityDto {
  @ApiProperty({ example: '2025-08-20' })
  @IsDateString()
  date: string;

  @ApiProperty({ example: '10:00:00', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  startTime?: string;

  @ApiProperty({ example: '13:00:00', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  endTime?: string;
}
