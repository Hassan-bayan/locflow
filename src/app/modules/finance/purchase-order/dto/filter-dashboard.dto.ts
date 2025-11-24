import { IsOptional, IsEnum } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum ChampionType {
  REVENUE = 'Revenue Champion',
  QUALITY = 'Quality Star',
  ON_TIME = 'On Time Hero',
}

export class DashboardFilter {
  @ApiPropertyOptional({
    description: 'Start date for top achievers filtering (YYYY-MM-DD)',
    type: String,
  })
  @IsOptional()
  fromDate?: string;

  @ApiPropertyOptional({
    description: 'End date for top achievers filtering (YYYY-MM-DD)',
    type: String,
  })
  @IsOptional()
  toDate?: string;

  @ApiPropertyOptional({
    description: 'Type of champion to display',
    enum: ChampionType,
    enumName: 'ChampionType',
  })
  @IsOptional()
  @IsEnum(ChampionType)
  championType?: ChampionType;
}