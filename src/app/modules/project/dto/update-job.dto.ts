import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateJobDto } from './create-job.dto';
import { IsEnum, IsNumber, IsOptional } from 'class-validator';
import { JobStatus } from '../enums/job-status.enum';

export class UpdateJobDto extends PartialType(CreateJobDto) {

  @IsOptional()
  @IsNumber()
  readonly targetLanguageId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  readonly purchaseOrderId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  readonly jobPrice?: number;

  @ApiProperty({ enum: JobStatus, example: JobStatus.Completed })
  @IsOptional()
  @IsEnum(JobStatus)
  readonly status?: JobStatus;
}
