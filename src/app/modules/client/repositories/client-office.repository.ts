import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { ClientOfficeEntity } from '../entities/client-office.entity';
import { WhereOptions } from 'sequelize';

@Injectable()
export class ClientOfficeRepository extends BaseRepository<ClientOfficeEntity> {
  constructor(
    @InjectModel(ClientOfficeEntity)
    private readonly clientOfficeModel: typeof ClientOfficeEntity,
  ) {
    super(clientOfficeModel);
  }

  async getClientOfficePriceList(filters: WhereOptions<ClientOfficeEntity>) {
    const data = await this.clientOfficeModel.findOne({
      where: filters,
      attributes: ['id', 'uuid', 'name', 'address'],
      include: [
        {
          association: 'priceList',
          attributes: ['id', 'uuid','name'],
          include: [
            { association: 'currency', attributes: ['name', 'symbol'] },
            {
              association: 'priceRate',
              attributes: ['id', 'uuid', 'unitPrice'],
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
        },
      ],
    });

    return data;
  }
}
