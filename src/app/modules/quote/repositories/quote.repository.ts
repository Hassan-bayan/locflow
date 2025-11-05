import { Injectable } from '@nestjs/common';
import { QuoteEntity } from '../entities/quote.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class QuoteRepository extends BaseRepository<QuoteEntity> {
  constructor(
    @InjectModel(QuoteEntity)
    private readonly quoteModel: typeof QuoteEntity,
  ) {
    super(quoteModel);
  }
}
