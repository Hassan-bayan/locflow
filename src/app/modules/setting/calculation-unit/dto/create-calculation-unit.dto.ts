import { IsDecimal, IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { CreateDto } from '../../../../shared/dtos/create-dto';
import { ApiProperty } from '@nestjs/swagger';
import { CalculationUnitTypeEnum } from '../enums/calculation-unit.enum';

export class CreateCalculationUnitDto extends CreateDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Exchange Ratio',
    example: '1.00',
  })
  @IsNotEmpty()
  @IsDecimal({ decimal_digits: '2' })
  exchangeRatio: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Type of entity',
    example: CalculationUnitTypeEnum.PERCENTAGE,
  })
  @IsOptional()
  @IsEnum(CalculationUnitTypeEnum)
  type?: CalculationUnitTypeEnum;
}
