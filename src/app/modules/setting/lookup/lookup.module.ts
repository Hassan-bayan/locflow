import { Module } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { LookupController } from './lookup.controller';
import { LookupRepository } from './repositories/lookup.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { LookupEntity } from './entities/lookup.entity';

@Module({
  imports: [SequelizeModule.forFeature([LookupEntity])],
  controllers: [LookupController],
  providers: [LookupService, LookupRepository],
  exports: [LookupService, LookupRepository],
})
export class LookupModule {}
