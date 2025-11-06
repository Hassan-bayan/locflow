import { Injectable } from '@nestjs/common';
import { LanguageEntity } from './entities/language.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';

@Injectable()
export class LanguageRepository extends BaseRepository<LanguageEntity> {
  constructor(
    @InjectModel(LanguageEntity)
    private readonly langModel: typeof LanguageEntity,
  ) {
    super(langModel);
  }

  async findByNameIn(tenantId: number, filters: Array<string>) {
    const lang = await this.langModel.findAll({
      where: {
        tenantId,
        name: {
          [Op.in]: filters,
        },
      },
    });

    return lang;
  }

  async findByIdsIn(filters: Array<number>, attributes?: string[]) {
    const lang = await this.langModel.findAll({
      where: {
        id: {
          [Op.in]: filters,
        },
      },
      ...(attributes && { attributes }),
    });

    return lang;
  }
}
