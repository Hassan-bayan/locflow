import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { PriceRateEntity } from '../entities/price-rate.entity';
import { Attributes, WhereOptions } from 'sequelize';

export class PriceRateRepository extends BaseRepository<PriceRateEntity> {
  constructor(
    @InjectModel(PriceRateEntity)
    private readonly priceRateModel: typeof PriceRateEntity,
  ) {
    super(priceRateModel);
  }

  async priceRateDetails(
    filters: WhereOptions<Attributes<PriceRateEntity>>,
  ): Promise<PriceRateEntity> {
    const priceRate = await this.priceRateModel.findOne({
      where: filters,
      include: [
        {
          association: 'workUnit',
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
        {
          association: 'service',
          attributes: ['id', 'name'],
        },
        {
          association: 'specialization',
          attributes: ['id', 'name'],
        },
        {
          association: 'accounts',
          attributes: ['id', 'name'],
        },
      ],
    });

    return priceRate?.get({ plain: true }) ?? null;
  }
}
