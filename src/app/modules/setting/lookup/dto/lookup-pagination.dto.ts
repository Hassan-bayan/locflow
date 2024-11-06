import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { LookupTypeEnum } from '../enums/lookup.enum';
import { IsEnum, IsNotEmpty } from 'class-validator';

export class LookupPaginationDto extends PaginationDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Type of entity',
    example: LookupTypeEnum.COUNTRY,
  })
  @IsEnum(LookupTypeEnum)
  @IsNotEmpty()
  readonly lookupType: string;
}
