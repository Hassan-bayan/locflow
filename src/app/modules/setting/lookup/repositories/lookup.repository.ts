import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { LookupEntity } from '../entities/lookup.entity';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';

export class LookupRepository extends BaseRepository<LookupEntity> {
  constructor(
    @InjectModel(LookupEntity)
    private readonly lookupModel: typeof LookupEntity,
  ) {
    super(lookupModel);
  }

  async findLookupsByIn(filters: WhereOptions<Attributes<LookupEntity>>) {
    const lookups = await this.lookupModel.findAll({
      where: filters,
      raw: true,
    });
    return lookups;
  }

  async getCountries(filters: WhereOptions<Attributes<LookupEntity>> = null) {
    const countries = await this.lookupModel.findAll({
      where: {
        ...filters,
        lookupType: 'country',
      },
      attributes: ['id', 'name'],
    });
    return countries;
  }

  async getListLookups(filters: WhereOptions<Attributes<LookupEntity>> = null) {
    const lookups = await this.lookupModel.findAll({
      where: filters,
      raw: true,
    });

    const groupedLookups = lookups.reduce((acc, lookup) => {
      if (!acc[lookup.lookupType]) {
        acc[lookup.lookupType] = [];
      }

      acc[lookup.lookupType].push(lookup);

      return acc;
    }, {});
    return groupedLookups;
  }
}
