import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { QuotationEntity } from './entities/quotation.entity';
import { QuotationRepository } from './repositories/quotation.repository';
import { QuotationService } from './services/quotation.service';
import { QuotationController } from './controllers/quotation.controller';
import { ServiceModule } from '../setting/service/service.module';
import { UserModule } from '../user/user.module';
import { LookupModule } from '../setting/lookup/lookup.module';
import { ClientModule } from '../client/client.module';
import { ProjectModule } from '../project/project.module';
import { CalculationUnitModule } from '../setting/calculation-unit/calculation-unit.module';
import { LanguageModule } from '../setting/language/language.module';

@Module({
  imports: [
    SequelizeModule.forFeature([QuotationEntity]),
    ServiceModule,
    UserModule,
    LookupModule,
    ClientModule,
    ProjectModule,
    CalculationUnitModule,
    LanguageModule,
    ProjectModule,
  ],
  controllers: [QuotationController],
  providers: [QuotationRepository, QuotationService],
})
export class QuotationModule {}
