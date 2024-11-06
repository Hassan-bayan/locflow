import { Module } from '@nestjs/common';
import { LanguageService } from './language.service';
import { LanguageController } from './language.controller';
import { LanguageRepository } from './language.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { LanguageEntity } from './entities/language.entity';

@Module({
  imports: [SequelizeModule.forFeature([LanguageEntity])],
  controllers: [LanguageController],
  providers: [LanguageRepository, LanguageService],
  exports: [LanguageService, LanguageRepository],
})
export class LanguageModule {}
