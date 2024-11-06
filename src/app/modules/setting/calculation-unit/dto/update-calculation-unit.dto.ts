import { PartialType } from '@nestjs/swagger';
import { CreateCalculationUnitDto } from './create-calculation-unit.dto';

export class UpdateCalculationUnitDto extends PartialType(
  CreateCalculationUnitDto,
) {}
