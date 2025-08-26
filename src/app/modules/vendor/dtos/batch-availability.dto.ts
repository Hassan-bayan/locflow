import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  Matches,
  ValidateIf,
} from 'class-validator';
import { AvailabilityStatus } from './create-availability.dto';

export class BatchAvailabilityDto {
  @ApiProperty({ example: ['2025-08-20', '2025-08-21'] })
  @IsDateString({}, { each: true })
  dates: string[];

  @ApiProperty({
    enum: AvailabilityStatus,
    example: AvailabilityStatus.DAY_OFF,
  })
  @IsEnum(AvailabilityStatus)
  status: AvailabilityStatus;

  @ApiProperty({ example: '10:00:00', required: false })
  @ValidateIf((o) => o.status === AvailabilityStatus.BUSY)
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  startTime?: string;

  @ApiProperty({ example: '13:00:00', required: false })
  @ValidateIf((o) => o.status === AvailabilityStatus.BUSY)
  @IsString()
  @Matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/)
  endTime?: string;

  @ApiProperty({ example: 'Vacation days', required: false })
  @IsOptional()
  @IsString()
  notes?: string;
}
