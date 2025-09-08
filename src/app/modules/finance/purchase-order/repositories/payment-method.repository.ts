import { BaseRepository } from '../../../../../app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { PurchaseOrder } from '../entities/purchase-order.entity';
import { Attributes, WhereOptions } from 'sequelize';

export class PurchaseOrderRepository extends BaseRepository<PurchaseOrder> {
  constructor(
    @InjectModel(PurchaseOrder)
    private readonly poModel: typeof PurchaseOrder,
  ) {
    super(poModel);
  }

  async poDetails(
    filters: WhereOptions<Attributes<PurchaseOrder>>,
  ): Promise<PurchaseOrder> {
    const vendor = await this.poModel.findOne({
      where: filters,
      include: [
        {
          association: 'createdBy',
          attributes: ['firstName', 'lastName', 'email'],
        },
        {
          association: 'currency',
          attributes: ['name'],
        },
        {
          association: 'jobs',
          attributes: ['id', 'name', 'workQuantity', 'startDate', 'endDate'],
          include: [
            {
              association: 'calculationUnit',
              attributes: ['name'],
            },
          ]
        },
        {
          association: 'clientOffice',
          attributes: ['id', 'uuid', 'name', 'code'],
          include: [
            {
              association: 'client',
              attributes: ['id', 'uuid', 'name'],
            },
          ],
        },
      ],
    });

    return vendor?.get({ plain: true }) ?? null;
  }
}
