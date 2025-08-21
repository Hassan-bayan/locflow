import { PartialType } from '@nestjs/mapped-types';
import { CreateRequestDto } from './create-request.dto';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateRequestDto extends PartialType(CreateRequestDto) {
  @IsEnum([
    'pending',
    'assigned',
    'in_progress',
    'review',
    'completed',
    'cancelled',
    'on_hold',
  ])
  @IsOptional()
  status?:
    | 'pending'
    | 'assigned'
    | 'in_progress'
    | 'review'
    | 'completed'
    | 'cancelled'
    | 'on_hold';
}
