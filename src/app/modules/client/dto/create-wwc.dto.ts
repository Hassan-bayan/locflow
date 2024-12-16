import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsString,
} from 'class-validator';

export class CreateWWC {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Type',
    example: 'Perfect Match',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Percentage',
    example: '25%',
  })
  @IsNotEmpty()
  @IsNumber()
  weight: number;

}
