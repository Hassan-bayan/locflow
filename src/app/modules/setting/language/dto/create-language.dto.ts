import { IsNotEmpty, IsString, Length } from 'class-validator';
import { CreateDto } from '../../../../shared/dtos/create-dto';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLanguageDto extends CreateDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Symbol of entity',
    example: 'EN',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 10)
  symbol: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Dialect of entity',
    example: 'American English',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 100)
  dialect: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'ISO Code 2 litter',
    example: 'xx',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 10)
  ISOCode2L: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'ISO Code 3 litter',
    example: 'xxx',
  })
  @IsNotEmpty()
  @IsString()
  @Length(1, 10)
  ISOCode3L: string;
}
