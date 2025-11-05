import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsDate,
  IsArray,
  ValidateNested,
  ArrayMinSize,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class JobLanguagePairDto {
  @ApiProperty({ description: 'Source language ID for the job' })
  @IsNotEmpty()
  @IsNumber()
  sourceLanguageId: number;

  @ApiProperty({ description: 'Target language ID for the job' })
  @IsNotEmpty()
  @IsNumber()
  targetLanguageId: number;

  @ApiProperty({ description: 'Start date for the jobs' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({ description: 'End date for the jobs' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({ description: 'Name of the job' })
  @IsNotEmpty()
  @IsString()
  name: string;
}

export class ConvertQuoteToJobsDto {
  @ApiProperty({
    description:
      'Project UUID (optional, if not provided a new project will be created)',
    required: false,
  })
  @IsOptional()
  @IsString()
  projectUuid?: string;

  @ApiProperty({
    description:
      'Start date for the project (required if creating new project)',
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startDate?: Date;

  @ApiProperty({
    description: 'End date for the project (required if creating new project)',
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endDate?: Date;

  @ApiProperty({
    description: 'Array of language pairs and job names with individual dates',
    type: [JobLanguagePairDto],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => JobLanguagePairDto)
  jobs: JobLanguagePairDto[];
}
