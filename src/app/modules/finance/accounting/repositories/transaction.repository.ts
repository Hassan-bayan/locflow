import { Injectable } from '@nestjs/common';
import { TransactionEntity } from '../entities';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';

@Injectable()
export class TransactionRepository extends BaseRepository<TransactionEntity> {
  constructor(
    @InjectModel(TransactionEntity)
    private readonly transactionModel: typeof TransactionEntity,
  ) {
    super(transactionModel);
  }
}
