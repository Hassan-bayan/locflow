import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ArrayNotEmpty } from 'class-validator';
import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateTaskStatusDto {
  @ApiProperty({ example: 'Ready', description: 'The unique name of the status' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 2,
    description: 'The order of the status (higher numbers appear later)',
    required: false,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  order?: number;

  @ApiProperty({
    example: 1,
    description: 'Task id',
    required: true,
  })
  @IsInt()
  @Min(0)
  @IsNotEmpty()
  taskId?: number;
}

export class SortStatusesDto {
  @ApiProperty({
    example: [3, 1, 2],
    description: 'Array of status IDs in the desired order',
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  ids: number[];
}
