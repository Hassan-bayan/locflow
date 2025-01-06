import { ApiProperty } from '@nestjs/swagger';
import { BaseWWC } from './base-wwc.dto';
import { IsOptional } from 'class-validator';

export class CreateWWC extends BaseWWC {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ID of the WWC entry (not required for creation)',
  })
  @IsOptional()
  id?: number;
}
