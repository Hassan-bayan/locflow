import { Module } from '@nestjs/common';
import { ServiceService } from './service.service';
import { ServiceController } from './service.controller';
import { ServiceRepository } from './service.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { ServiceEntity } from './entities/service.entity';

@Module({
  imports: [SequelizeModule.forFeature([ServiceEntity])],
  controllers: [ServiceController],
  providers: [ServiceRepository, ServiceService],
  exports: [ServiceRepository, ServiceService],
})
export class ServiceModule {}
