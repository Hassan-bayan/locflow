import { Injectable } from '@nestjs/common';
import { CalculationUnitEntity } from './entities/calculation-unit.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class CalculationUnitRepository extends BaseRepository<CalculationUnitEntity> {
  constructor(
    @InjectModel(CalculationUnitEntity)
    private readonly calcUnitModel: typeof CalculationUnitEntity,
  ) {
    super(calcUnitModel);
  }
}
