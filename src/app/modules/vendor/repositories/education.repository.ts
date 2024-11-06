import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { EducationEntity } from '../entities/education.entity';

@Injectable()
export class EducationRepository extends BaseRepository<EducationEntity> {
  constructor(
    @InjectModel(EducationEntity)
    private readonly educationModel: typeof EducationEntity,
  ) {
    super(educationModel);
  }
}
