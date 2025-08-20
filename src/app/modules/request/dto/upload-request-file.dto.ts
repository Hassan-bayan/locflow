import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsEnum } from 'class-validator';
import { RequestFileDirection } from '../entities/request-file.entity';

export class UploadRequestFileDto {
  @ApiProperty({
    description: 'File direction',
    enum: RequestFileDirection,
    default: RequestFileDirection.IN,
  })
  @IsOptional()
  @IsEnum(RequestFileDirection)
  direction?: RequestFileDirection = RequestFileDirection.IN;
}
