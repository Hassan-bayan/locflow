import { BaseRepository } from '../../../../../app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { PurchaseOrder } from '../entities/purchase-order.entity';
import { Attributes, literal, WhereOptions } from 'sequelize';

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
          attributes: [
            'id',
            'name',
            'workQuantity',
            'startDate',
            'endDate',
            [
              literal(`(
      SELECT SUM(po2."totalPrice")
      FROM purchase_orders po2
      JOIN purchase_order_jobs poj2
        ON po2.id = poj2."purchaseOrderId"
      WHERE poj2."jobId" = "jobs".id
    )`),
              'totalPriceForTheSameJob',
            ],
          ],

          include: [
            {
              association: 'calculationUnit',
              attributes: ['name'],
            },
            {
              association: 'createdBy',
              attributes: ['firstName', 'lastName', 'email'],
            }
          ],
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
