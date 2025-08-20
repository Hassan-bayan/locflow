import {
  IsNotEmpty,
  IsNumber,
  IsString,
  IsOptional,
  IsObject,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AddTaskServiceDto {
  @ApiProperty({
    description: 'The ID of the service',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  serviceId: number;

  @ApiProperty({
    description: 'Category of the task service',
    example: 'translation',
  })
  @IsString()
  @IsNotEmpty()
  category: string;

  @ApiProperty({
    description: 'Source language ',
    example: 'arsa',
  })
  @IsString()
  @IsNotEmpty()
  sourceLanguage: string;

  @ApiProperty({
    description: 'Target language ',
    example: 'arsa',
  })
  @IsString()
  @IsNotEmpty()
  targetLanguage: string;

  @ApiProperty({
    description: 'Field of expertise',
    example: 'medical',
  })
  @IsString()
  @IsNotEmpty()
  field: string;

  @ApiProperty({
    description: 'Country',
    example: 'Egypt',
  })
  @IsString()
  @IsNotEmpty()
  country: string;

  @ApiProperty({
    description: 'Quantity of work',
    example: 1000,
  })
  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @ApiProperty({
    description: 'Work unit ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  workUnitId: number;

  @ApiProperty({
    description: 'Calling rate',
    example: 0.15,
  })
  @IsNumber()
  @IsNotEmpty()
  callingRate: number;

  @ApiProperty({
    description: 'Price for the service',
    example: 150.0,
  })
  @IsNumber()
  @IsNotEmpty()
  price: number;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Rush job',
    required: false,
  })
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiProperty({
    description: 'Additional requirements as JSON object',
    example: { urgency: 'high', format: 'pdf' },
    required: false,
  })
  @IsObject()
  @IsOptional()
  additionalRequirements?: object;

  @ApiProperty({
    description: 'Status of the task service',
    enum: ['pending', 'in_progress', 'completed', 'cancelled'],
    example: 'pending',
    required: false,
  })
  @IsEnum(['pending', 'in_progress', 'completed', 'cancelled'])
  @IsOptional()
  status?: 'pending' | 'in_progress' | 'completed' | 'cancelled';
}
