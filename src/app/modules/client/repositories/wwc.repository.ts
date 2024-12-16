import { InjectModel } from '@nestjs/sequelize';
import { WWCEntity } from '../entities/wwc-entity';
import { BaseRepository } from './../../../../app/shared/classes/base-repository';

export class WWCRepository extends BaseRepository<WWCEntity> {
  constructor(
    @InjectModel(WWCEntity)
    private readonly wwcModel: typeof WWCEntity,
  ) {
    super(wwcModel);
  }  
}
