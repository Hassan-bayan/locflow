import { IsNotEmpty, IsString, Length } from 'class-validator';
import { CreateDto } from '../../../../shared/dtos/create-dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCurrencyDto extends CreateDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Symbol of entity',
    example: '€',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 20)
  symbol: string;
  @ApiProperty({
    type: String,
    required: true,
    description: 'ISO code',
    example: '€',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 20)
  ISOCode: string;
}
