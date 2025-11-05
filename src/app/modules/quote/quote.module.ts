import { Module } from '@nestjs/common';
import { QuoteController } from './controllers/quote.controller';
import { QuoteService } from './services/quote.service';
import { QuoteRepository } from './repositories/quote.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { QuoteEntity } from './entities/quote.entity';
import { QuoteFileEntity } from './entities/quote-file.entity';
import { ClientModule } from '../client/client.module';
import { RequestModule } from '../request/request.module';
import { ProjectModule } from '../project/project.module';
import { LanguageModule } from '../setting/language/language.module';
import { CalculationUnitModule } from '../setting/calculation-unit/calculation-unit.module';

@Module({
  imports: [
    SequelizeModule.forFeature([QuoteEntity, QuoteFileEntity]),
    ClientModule,
    RequestModule,
    ProjectModule,
    LanguageModule,
    CalculationUnitModule,
  ],
  controllers: [QuoteController],
  providers: [QuoteRepository, QuoteService],
  exports: [QuoteRepository, QuoteService],
})
export class QuoteModule {}
