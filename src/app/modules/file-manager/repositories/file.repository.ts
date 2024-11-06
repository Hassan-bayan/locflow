import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { FileEntity } from '../entities/file.entity';

@Injectable()
export class FileRepository extends BaseRepository<FileEntity> {
  constructor(
    @InjectModel(FileEntity)
    private readonly fileModel: typeof FileEntity,
  ) {
    super(fileModel);
  }
}
