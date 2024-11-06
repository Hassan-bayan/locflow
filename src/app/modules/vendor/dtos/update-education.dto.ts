import { IsNotEmpty } from 'class-validator';

import { PartialType } from '@nestjs/mapped-types';
import { CreateEducationDto } from './create-education.dto';

export class UpdateEducationDto extends PartialType(CreateEducationDto) {
  @IsNotEmpty()
  vendorId: number;
}
