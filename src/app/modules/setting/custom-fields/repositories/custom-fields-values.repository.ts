import { BaseRepository } from '../../../../shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { CustomFieldEntity } from '../../../../shared/entities/customFields.entity';
import { CustomFieldValueEntity } from '../entities/custom-field-value.entity';

export class CustomFieldsValueRepository extends BaseRepository<CustomFieldValueEntity> {
  constructor(
    @InjectModel(CustomFieldValueEntity)
    private readonly customFieldValueModel: typeof CustomFieldValueEntity,
  ) {
    super(customFieldValueModel);
  }  
}
