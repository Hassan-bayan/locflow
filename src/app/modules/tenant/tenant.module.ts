import { Module } from '@nestjs/common';
import { TenantService } from './tenant.service';
import { TenantController } from './tenant.controller';
import { TenantRepository } from './repositories/tenant.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { TenantEntity } from './entities/tenant.entity';

@Module({
  imports: [SequelizeModule.forFeature([TenantEntity])],
  providers: [TenantRepository, TenantService],
  controllers: [TenantController],
  exports: [TenantService, TenantRepository],
})
export class TenantModule {}
