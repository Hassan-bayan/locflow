import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional } from 'class-validator';

export class UpdateClientSettingDto {
  @ApiProperty({
    type: Number,
    required: false,
    description: 'Default Currency',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  readonly currencyId?: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Account Manager',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  readonly accountManagerId?: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Sales person',
    example: 1,
  })
  @IsOptional()
  @IsNumber()
  readonly salesPersonId?: number;
}
