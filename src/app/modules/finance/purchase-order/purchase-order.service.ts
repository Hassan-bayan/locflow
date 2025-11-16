import { BadRequestException, forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { PurchaseOrderRepository } from './repositories/payment-method.repository';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { PurchaseOrderJobEntity } from './entities/purchase-order-job.entity';
import { Sequelize } from 'sequelize-typescript';
import { JobEntity } from '../../project/entities/job.entity';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { ClientOfficeEntity } from '../../client/entities/client-office.entity';
import { ClientEntity } from '../../client/entities/client.entity';
import { PurchaseOrderQueryDto } from './dto/po-query.dto';
import { col, fn, literal, Transaction } from 'sequelize';
import { UserEntity } from '../../user/entities/user.entity';
import { JobStatus } from '../../project/enums/job-status.enum';
import { PurchaseOrder, PurchaseStatusEnum } from './entities/purchase-order.entity';
import { JobService } from '../../project/services/jobs.service';
import { validatePurchaseOrderTotalPriceWithVendorCost } from './validations/po-price-with-vendor-cost';
import { validateJobPriceWithJobVendorCost } from './validations/job-price-with-vendor-cost';
import { validateAndUpdateJobPOStatus } from './validations/update-job-po-status';

@Injectable()
export class PurchaseOrderService extends BaseService {
  constructor(
    private readonly purchaseOrderRepository: PurchaseOrderRepository,
    @InjectModel(PurchaseOrderJobEntity)
    private readonly purchaseOrderJobModel: typeof PurchaseOrderJobEntity,
    @InjectConnection() private readonly sequelize: Sequelize,
    @Inject(forwardRef(() => JobService)) private readonly jobService: JobService,
  ) {
    super(purchaseOrderRepository);
  }

  async findAllPos(user: CurrentUserDto, paginationDto: PurchaseOrderQueryDto) {
    const { page, limit, clientId } = paginationDto;
    const offset = (page - 1) * limit;

    const where: any = { tenantId: user.tenantId };

    const pos = await this.purchaseOrderRepository.findAndCountAll({
      limit,
      offset,
      where,
      include: [
        {
          model: JobEntity,
          as: 'jobs',
          through: { attributes: [] },
        },
        {
          model: CurrencyEntity,
          as: 'currency',
          attributes: ['name', 'symbol'],
        },
        {
          model: UserEntity,
          as: 'createdBy',
          attributes: ['firstName', 'lastName', 'email'],
        },
        {
          model: ClientOfficeEntity,
          as: 'clientOffice',
          include: [
            {
              model: ClientEntity,
              as: 'client',
              attributes: ['id', 'name'],
              ...(clientId
                ? { where: { id: clientId }, required: true }
                : {}),
            },
          ],
          required: !!clientId,
        },
      ],
      attributes: {
        include: [
          [
            literal(`(
            SELECT SUM(po2."totalPrice")
            FROM purchase_orders po2
            JOIN purchase_order_jobs poj2
              ON po2.id = poj2."purchaseOrderId"
            WHERE poj2."jobId" IN (
              SELECT poj3."jobId"
              FROM purchase_order_jobs poj3
              WHERE poj3."purchaseOrderId" = "purchase_orders".id
            )
          )`),
            'totalPriceForTheSameJob',
          ],
        ],
      },
      distinct: true,
    } as any);

    return {
      totalCount: pos.count,
      totalPage: Math.ceil(pos.count / limit),
      currentPage: page,
      data: pos.rows,
    };
  }


  async create(
    user: CurrentUserDto,
    createPurchaseOrderDto: CreatePurchaseOrderDto,
  ) {
    const { tenantId, userId } = user;
    const transaction = await this.sequelize.transaction();

    try {
      const checkIfExists = await this.purchaseOrderRepository.findOneBy({
        tenantId,
        code: createPurchaseOrderDto.code,
      });

      if (checkIfExists) {
        throw new BadRequestException(`This code already exists.`);
      }

      const checkJob = await validatePurchaseOrderTotalPriceWithVendorCost(
        tenantId,
        createPurchaseOrderDto.jobId,
        createPurchaseOrderDto.totalPrice,
        createPurchaseOrderDto.currencyId,
        transaction,
      );

      // ✅ Correct usage with options object
      await validateJobPriceWithJobVendorCost(checkJob, { createPurchaseOrderDto });

      const po = await this.purchaseOrderRepository.create(
        { ...createPurchaseOrderDto, tenantId, createdById: userId },
        { transaction },
      );

      if (createPurchaseOrderDto.jobId) {
        await JobEntity.update(
          { status: JobStatus.Completed },
          { where: { id: createPurchaseOrderDto.jobId }, transaction },
        );

        await this.purchaseOrderJobModel.create(
          {
            purchaseOrderId: po.id,
            jobId: createPurchaseOrderDto.jobId,
            jobPrice: createPurchaseOrderDto.jobPrice,
          },
          { transaction },
        );
      }

      await validateAndUpdateJobPOStatus(checkJob.id, transaction);

      await transaction.commit();
      return po;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }



  async findPOByUuId(user: CurrentUserDto, uuid: string) {
    const { tenantId } = user;

    const po = await this.purchaseOrderRepository.poDetails({
      uuid,
      tenantId
    })
    if (!po) {
      throw new NotFoundException('PO not found');
    }
    return po
  }

  async closePO(user: CurrentUserDto, uuid: string) {
    const po = await PurchaseOrder.findOne({
      where: { tenantId: user.tenantId, uuid },
      include: [
        {
          model: JobEntity,
          through: { attributes: [] },
          attributes: ['id', 'status'],
        },
      ],
    });

    if (!po) {
      throw new NotFoundException('Purchase order not found');
    }

    const hasOpenJobs = po.jobs.some((job) => job.status !== JobStatus.Closed);
    if (hasOpenJobs) {
      throw new BadRequestException('Cannot close PO because its related jobs are not closed');
    }

    await PurchaseOrder.update(
      {
        status: PurchaseStatusEnum.CLOSED,
        updatedById: user.userId,
      },
      {
        where: { tenantId: user.tenantId, uuid },
      },
    );

    const updatedPo = await PurchaseOrder.findOne({
      where: { tenantId: user.tenantId, uuid },
    });

    return updatedPo?.get({ plain: true });
  }



  async remove(purchaseOrderId: number, jobId: number) {
    const deletedCount = await PurchaseOrderJobEntity.destroy({
      where: {
        purchaseOrderId,
        jobId,
      },
    });

    if (deletedCount === 0) {
      throw new NotFoundException(
        `No relation found for purchaseOrderId=${purchaseOrderId} and jobId=${jobId}`,
      );
    }

    return {
      message: `Removed successfully`,
    };
  }

  async update(
    user: CurrentUserDto,
    uuid: string,
    updatePurchaseOrderDto: UpdatePurchaseOrderDto,
  ) {
    const [affectedRows, [updatedOrder]] = await PurchaseOrder.update(
      updatePurchaseOrderDto,
      {
        where: {
          uuid,
          tenantId: user.tenantId,
        },
        returning: true,
      },
    );

    if (affectedRows === 0) {
      throw new Error('Purchase order not found or not authorized to update');
    }

    return updatedOrder;
  }


}
