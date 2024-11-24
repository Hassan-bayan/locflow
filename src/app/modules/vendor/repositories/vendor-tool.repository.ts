import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { VendorToolEntity } from '../entities/vendor-tool.entity';

@Injectable()
export class VendorToolRepository extends BaseRepository<VendorToolEntity> {
  constructor(
    @InjectModel(VendorToolEntity)
    private readonly vednorToolModel: typeof VendorToolEntity,
  ) {
    super(vednorToolModel);
  }
}
