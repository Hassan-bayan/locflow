import { Injectable } from '@nestjs/common';
import { ServiceEntity } from './entities/service.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class ServiceRepository extends BaseRepository<ServiceEntity> {
  constructor(
    @InjectModel(ServiceEntity)
    private readonly serviceModel: typeof ServiceEntity,
  ) {
    super(serviceModel);
  }
}
