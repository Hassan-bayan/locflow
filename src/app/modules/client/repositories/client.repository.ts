import { Injectable } from '@nestjs/common';
import { ClientEntity } from '../entities/client.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, Sequelize, WhereOptions } from 'sequelize';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';

@Injectable()
export class ClientRepository extends BaseRepository<ClientEntity> {
  constructor(
    @InjectModel(ClientEntity)
    private readonly clientModel: typeof ClientEntity,
  ) {
    super(clientModel);
  }

  async findClientDetails(filters: WhereOptions<Attributes<ClientEntity>>) {
    const client = await this.clientModel.findOne({
        where: filters,
        include: [
            { association: 'accountManager' },
            { association: 'currency' },
            { association: 'country' },
            { association: 'contacts' },
            {
                association: 'addOnes',
                attributes: ['id', 'attrName'],
                include: [
                    {
                        association: 'attrValues',
                        attributes: ['id', 'attrValue'],
                    },
                ],
            },
            {
                model: CustomFieldValueEntity,
                as: 'customFieldValues',
                required: false,
                include: [
                    {
                        model: CustomFieldEntity,
                        as: 'customField',
                        where: {
                            modelName: 'Client',
                        },
                        required: true,
                        attributes: ['name', 'dataType'],
                    },
                ],
                attributes: ['id','attrValue'],
            },
        ],
    });

    return client?.get({ plain: true }) ?? null;
}

  async getClientPersons(
    filters: WhereOptions<Attributes<ClientEntity>>,
  ): Promise<ClientEntity> {
    const client = await this.clientModel.findOne({
      where: filters,
      include: [
        {
          association: 'accountManager',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          association: 'salesPerson',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
      ],
      attributes: [],
    });
    return client?.get({ plain: true }) ?? null;
  }
}
