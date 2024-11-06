import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { CurrencyModule } from 'src/app/modules/setting/currency/currency.module';
import { LanguageModule } from 'src/app/modules/setting/language/language.module';
import { LookupModule } from 'src/app/modules/setting/lookup/lookup.module';
import { ServiceModule } from 'src/app/modules/setting/service/service.module';
import { CalculationUnitModule } from 'src/app/modules/setting/calculation-unit/calculation-unit.module';
import { PriceListService } from './services/price-list.service';
import { PriceListController } from './controllers/price-list.controller';
import { PriceListRepository } from './repositories/price-list.repository';
import { PriceListEntity } from './entities/price-list.entity';
import { PriceRateRepository } from './repositories/price-rate.repository';
import { PriceRateEntity } from './entities/price-rate.entity';
import { PriceRateService } from './services/price-rate.service';
import { PriceRateController } from './controllers/price-rate.controller';
import { ClientModule } from '../../client/client.module';

@Module({
  imports: [
    SequelizeModule.forFeature([PriceListEntity, PriceRateEntity]),
    CurrencyModule,
    LanguageModule,
    LookupModule,
    ServiceModule,
    CalculationUnitModule,
    ClientModule,
  ],
  controllers: [PriceListController, PriceRateController],
  providers: [
    PriceListService,
    PriceListRepository,
    PriceRateService,
    PriceRateRepository,
  ],
})
export class PriceListModule {}
