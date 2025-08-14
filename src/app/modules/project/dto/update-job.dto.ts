import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateJobDto } from './create-job.dto';
import { IsNumber, IsOptional } from 'class-validator';

export class UpdateJobDto extends PartialType(CreateJobDto) {
  
  @IsOptional()
  @IsNumber()
  readonly targetLanguageId?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsNumber()
  readonly purchaseOrderId?: number;
}
