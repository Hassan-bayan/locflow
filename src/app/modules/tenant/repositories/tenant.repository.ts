import { Injectable } from '@nestjs/common';
import { TenantEntity } from '../entities/tenant.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class TenantRepository extends BaseRepository<TenantEntity> {
  constructor(
    @InjectModel(TenantEntity)
    private readonly lookupModel: typeof TenantEntity,
  ) {
    super(lookupModel);
  }
}
