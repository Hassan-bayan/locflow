import { Injectable } from '@nestjs/common';
import { TransferEntity } from '../entities';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';

@Injectable()
export class TransferRepository extends BaseRepository<TransferEntity> {
  constructor(
    @InjectModel(TransferEntity)
    private readonly transferModel: typeof TransferEntity,
  ) {
    super(transferModel);
  }
}
