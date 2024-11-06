import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { PriceListEntity } from '../entities/price-list.entity';
import { InjectModel } from '@nestjs/sequelize';
import { FindPriceListByDto } from '../dto/find-price-list-by.dto';
import { Attributes, WhereOptions } from 'sequelize';

export class PriceListRepository extends BaseRepository<PriceListEntity> {
  constructor(
    @InjectModel(PriceListEntity)
    private readonly priceListModel: typeof PriceListEntity,
  ) {
    super(priceListModel);
  }

  async findPriceListBy(
    filters: WhereOptions<Attributes<PriceListEntity>>,
    findPriceListByDto: FindPriceListByDto,
  ) {
    const {
      serviceId,
      sourceLanguageId,
      targetLanguageId,
      workUnitId,
      accountId,
      specializationId,
    } = findPriceListByDto;

    const data = await this.priceListModel.findOne({
      where: filters,
      include: [
        {
          association: 'currency',
          attributes: ['name', 'symbol'],
        },
        {
          association: 'priceRate',
          attributes: ['unitPrice'],
          where: {
            serviceId: serviceId ?? null,
            sourceLanguageId: sourceLanguageId ?? null,
            targetLanguageId: targetLanguageId ?? null,
            workUnitId: workUnitId ?? null,
            accountId: accountId ?? null,
            specializationId: specializationId ?? null,
          },
          include: [
            { association: 'workUnit', attributes: ['name'] },
            { association: 'sourceLanguage', attributes: ['name'] },
            { association: 'targetLanguage', attributes: ['name'] },
            { association: 'service', attributes: ['name'] },
            { association: 'specialization', attributes: ['name'] },
            { association: 'accounts', attributes: ['name'] },
          ],
        },
      ],
    });

    return data;
  }
}
