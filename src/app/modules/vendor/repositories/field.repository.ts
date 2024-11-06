import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { FieldEntity } from '../entities/field.entity';

@Injectable()
export class FieldRepository extends BaseRepository<FieldEntity> {
  constructor(
    @InjectModel(FieldEntity)
    private readonly fieldModel: typeof FieldEntity,
  ) {
    super(fieldModel);
  }
}
