import { Module } from '@nestjs/common';
import { CalculationUnitService } from './calculation-unit.service';
import { CalculationUnitController } from './calculation-unit.controller';
import { CalculationUnitRepository } from './calculation-unit.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { CalculationUnitEntity } from './entities/calculation-unit.entity';

@Module({
  imports: [SequelizeModule.forFeature([CalculationUnitEntity])],
  controllers: [CalculationUnitController],
  providers: [CalculationUnitRepository, CalculationUnitService],
  exports: [CalculationUnitRepository, CalculationUnitService],
})
export class CalculationUnitModule {}
