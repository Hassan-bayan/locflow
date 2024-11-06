import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { FolderEntity } from '../entities/folder.entity';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class FolderRepository extends BaseRepository<FolderEntity> {
  constructor(
    @InjectModel(FolderEntity)
    private readonly folderModel: typeof FolderEntity,
  ) {
    super(folderModel);
  }
}
