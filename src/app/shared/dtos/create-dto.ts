import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Name of entity',
    example: 'John Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'State of entity',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Is this default entity',
    example: true,
  })
  @IsNotEmpty()
  @IsBoolean()
  default: boolean;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'Is this preferredItem',
    example: false,
  })
  @IsOptional()
  @IsBoolean()
  preferredItem?: boolean;
}
