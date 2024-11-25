import { BaseRepository } from '../../../../app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';

export class CustomFieldsRepository extends BaseRepository<CustomFieldEntity> {
  constructor(
    @InjectModel(CustomFieldEntity)
    private readonly customFieldModel: typeof CustomFieldEntity,
  ) {
    super(customFieldModel);
  }

  
}
