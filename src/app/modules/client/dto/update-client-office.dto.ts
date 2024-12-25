import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateClientOfficeDto } from './create-client-office.dto';
import { IsArray, IsOptional, ValidateNested } from 'class-validator';
import { UpdateWWC } from './update-wwc.dto';
import { Type } from 'class-transformer';

export class UpdateClientOfficeDto extends PartialType(CreateClientOfficeDto) {
    @ApiProperty({
      type: Array,
      required: false,
      description: 'WWC',
      example: [
        {
          id: 36,
          name: 'Word - New',
          weight: 90,
        },
      ],
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateWWC)
    wwc?: UpdateWWC[];
  }
