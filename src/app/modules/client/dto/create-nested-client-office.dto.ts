import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsNumber } from 'class-validator';
import { CreateClientOfficeDto } from './create-client-office.dto';

export class CreateNestedClientOfficeDto extends CreateClientOfficeDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'ClientId',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  clientId!: number | undefined;
}
