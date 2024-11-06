import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { QuotationEntity } from '../entities/quotation.entity';
import { Attributes, WhereOptions } from 'sequelize';

@Injectable()
export class QuotationRepository extends BaseRepository<QuotationEntity> {
  constructor(
    @InjectModel(QuotationEntity)
    private readonly quotationModel: typeof QuotationEntity,
  ) {
    super(quotationModel);
  }

  async findQuoteDetails(
    filters: WhereOptions<Attributes<QuotationEntity>>,
  ): Promise<QuotationEntity> {
    const quote = await this.quotationModel.findOne({
      where: filters,
      include: [
        { association: 'client', attributes: ['id', 'name'] },
        {
          association: 'primaryPM',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          association: 'service',
          attributes: ['id', 'name'],
        },
        {
          association: 'sourceLanguage',
          attributes: ['id', 'name'],
        },
        {
          association: 'targetLanguage',
          attributes: ['id', 'name'],
        },
      ],
    });

    return quote?.get({ plain: true }) ?? null;
  }
}
