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
import { col, fn, IncludeThroughOptions, literal, QueryTypes, Transaction } from 'sequelize';
import { UserEntity } from '../../user/entities/user.entity';
import { JobStatus } from '../../project/enums/job-status.enum';
import { PurchaseOrder, PurchaseStatusEnum } from './entities/purchase-order.entity';
import { JobService } from '../../project/services/jobs.service';
import { validatePurchaseOrderTotalPriceWithVendorCost } from './validations/po-price-with-vendor-cost';
import { validateJobPriceWithJobVendorCost } from './validations/job-price-with-vendor-cost';
import { validateAndUpdateJobPOStatus } from './validations/update-job-po-status';
import { JobPOStatus } from '../../project/enums/job-po-status.enum';
import { Op } from 'sequelize';
import { ChampionType, DashboardFilter } from './dto/filter-dashboard.dto';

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
        // await JobEntity.update(
        //   { status: JobStatus.Completed },
        //   { where: { id: createPurchaseOrderDto.jobId }, transaction },
        // );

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

    const hasOpenJobs = po.jobs.some((job) => job.status !== JobStatus.Invoiced); //Invoiced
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

  async dashboard(user: CurrentUserDto, query: DashboardFilter) {
    const dateFilter: any = {
      tenantId: user.tenantId,
    };

    if (query.fromDate && query.toDate) {
      dateFilter.createdAt = {
        [Op.between]: [new Date(query.fromDate), new Date(query.toDate)],
      };
    }

    const jobsPOStatus = await JobEntity.findAll({
      attributes: [
        'purchaseOrderStatus',
        [this.sequelize.fn('COUNT', this.sequelize.col('jobs.id')), 'count'],
      ],
      where: dateFilter,
      group: ['purchaseOrderStatus'],
      raw: true,
    });

    const statusCounts = jobsPOStatus.reduce(
      (acc, item: any) => {
        acc[item.purchaseOrderStatus] = parseInt(item.count, 10);
        return acc;
      },
      {
        [JobPOStatus.Pending]: 0,
        [JobPOStatus.Mismatch]: 0,
        [JobPOStatus.Confirmed]: 0,
      },
    );

    let champion = null;
    if (query.championType) {
      champion = await this.getChampion(query.championType, dateFilter);
    }

    const finance = await this.getMonthlyFinance(user.tenantId)

    return {
      jobsPOStatus: statusCounts,
      champion,
      finance
    };
  }

  private async getMonthlyFinance(tenantId: number) {
    const result = await this.sequelize.query(
      `
    SELECT
        m.month,
        COALESCE(j."totalJobRevenueUSD", 0) AS "totalJobRevenue",
        COALESCE(t."totalVendorCostUSD", 0) AS "totalVendorCost"
    FROM (
        -- All months from tasks and purchase_orders
        SELECT DISTINCT to_char(date_trunc('month', "createdAt"), 'YYYY-MM') AS month
        FROM tasks
        UNION
        SELECT DISTINCT to_char(date_trunc('month', "createdAt"), 'YYYY-MM') AS month
        FROM purchase_orders
    ) m
    LEFT JOIN (
        -- Aggregate jobPrice per month from purchase_order_jobs + purchase_orders + currency
        SELECT
            to_char(date_trunc('month', po."createdAt"), 'YYYY-MM') AS month,
            SUM(poj."jobPrice" / NULLIF(c."exchangeRate", 0)) AS "totalJobRevenueUSD"
        FROM purchase_order_jobs poj
        JOIN purchase_orders po ON po.id = poj."purchaseOrderId"
        JOIN currencies c ON po."currencyId" = c.id
        WHERE po."tenantId" = :tenantId
        GROUP BY to_char(date_trunc('month', po."createdAt"), 'YYYY-MM')
    ) j ON j.month = m.month
    LEFT JOIN (
        -- Aggregate vendorCost per month from tasks converted to USD
        SELECT
            to_char(date_trunc('month', t."createdAt"), 'YYYY-MM') AS month,
            SUM(t."vendorCost" / NULLIF(c."exchangeRate", 0)) AS "totalVendorCostUSD"
        FROM tasks t
        INNER JOIN jobs j2 ON j2.id = t."jobId"
        INNER JOIN purchase_order_jobs poj ON poj."jobId" = j2.id
        INNER JOIN purchase_orders po ON po.id = poj."purchaseOrderId"
        INNER JOIN currencies c ON po."currencyId" = c.id
        WHERE po."tenantId" = :tenantId
        GROUP BY to_char(date_trunc('month', t."createdAt"), 'YYYY-MM')
    ) t ON t.month = m.month
    ORDER BY m.month;
    `,
      {
        replacements: { tenantId },
        type: QueryTypes.SELECT,
      }
    );

    return result;
  }

  private async getChampion(championType: ChampionType, dateFilter: any) {
    switch (championType) {
      case ChampionType.REVENUE:
        return this.getRevenueChampion(dateFilter);
      case ChampionType.ON_TIME:
        return this.getOnTimeChampion(dateFilter);
      case ChampionType.QUALITY:
        return this.getQualityChampion(dateFilter);
      default:
        return null;
    }
  }

  private async getRevenueChampion(dateFilter: any) {
    const whereConditions = ['po."tenantId" = :tenantId'];
    const replacements: any = { tenantId: dateFilter.tenantId };

    if (dateFilter.createdAt) {
      whereConditions.push('po."createdAt" BETWEEN :fromDate AND :toDate');
      replacements.fromDate = dateFilter.createdAt[Op.between][0];
      replacements.toDate = dateFilter.createdAt[Op.between][1];
    }

    const whereClause = whereConditions.join(' AND ');

    const result = await this.sequelize.query(
      `
    SELECT 
      po."createdById",
      u.id as "userId",
      u."firstName",
      u."lastName",
      u.email,
      COALESCE(SUM(poj."jobPrice" / NULLIF(c."exchangeRate", 0)), 0) as "totalRevenueUSD"
    FROM purchase_orders po
    INNER JOIN purchase_order_jobs poj ON po.id = poj."purchaseOrderId"
    INNER JOIN users u ON po."createdById" = u.id
    INNER JOIN currencies c ON po."currencyId" = c.id
    WHERE ${whereClause}
    GROUP BY po."createdById", u.id, u."firstName", u."lastName", u.email
    ORDER BY "totalRevenueUSD" DESC
    `,
      {
        replacements,
        type: QueryTypes.SELECT,
      }
    );

    if (!result || result.length === 0) return null;

    return result.map((champion: any) => ({
      user: {
        id: champion.userId,
        firstName: champion.firstName,
        lastName: champion.lastName,
        email: champion.email,
      },
      value: parseFloat(champion.totalRevenueUSD),
    }));
  }

  private async getOnTimeChampion(dateFilter: any) {
    const whereConditions = ['j."tenantId" = :tenantId'];
    const replacements: any = { tenantId: dateFilter.tenantId };

    if (dateFilter.createdAt) {
      whereConditions.push('j."createdAt" BETWEEN :startDate AND :endDate');
      replacements.startDate = dateFilter.createdAt[Op.between][0];
      replacements.endDate = dateFilter.createdAt[Op.between][1];
    }

    whereConditions.push('j."status" = :completedStatus');
    whereConditions.push('j."completedAt" IS NOT NULL');
    whereConditions.push('j."endDate" IS NOT NULL');

    replacements.completedStatus = JobStatus.Completed;

    const whereClause = whereConditions.join(' AND ');

    const result = await this.sequelize.query(
      `
    SELECT 
      u.id as "userId",
      u."firstName",
      u."lastName",
      u.email,
      COUNT(j.id) as "totalJobs",

      -- FIXED: cast timestamps to timestamptz before comparing
      COUNT(
        CASE 
          WHEN (j."completedAt"::timestamptz) <= (j."endDate"::timestamptz) 
          THEN 1 
        END
      ) as "onTimeJobs",

      -- FIXED: same casting applied to the percentage calculation
      ROUND(
        (
          COUNT(
            CASE 
              WHEN (j."completedAt"::timestamptz) <= (j."endDate"::timestamptz) 
              THEN 1 
            END
          )::DECIMAL
          / NULLIF(COUNT(j.id), 0)
        ) * 100,
        2
      ) as "onTimePercentage"

    FROM jobs j
    INNER JOIN users u ON j."createdById" = u.id
    WHERE ${whereClause}
    GROUP BY u.id, u."firstName", u."lastName", u.email
    HAVING COUNT(j.id) > 0
    ORDER BY "onTimePercentage" DESC, "totalJobs" DESC
  `,
      {
        replacements,
        type: QueryTypes.SELECT,
      }
    );


    if (!result || result.length === 0) return null;

    return result.map((champion: any) => ({
      user: {
        id: champion.userId,
        firstName: champion.firstName,
        lastName: champion.lastName,
        email: champion.email,
      },
      totalJobs: parseInt(champion.totalJobs),
      onTimeJobs: parseInt(champion.onTimeJobs),
      percentage: parseFloat(champion.onTimePercentage),
    }));
  }

  private async getQualityChampion(dateFilter: any) {
    const whereConditions = ['j."calculationUnitId" = 1'];
    const replacements: any = {};

    if (dateFilter.tenantId) {
      whereConditions.push('po."tenantId" = :tenantId');
      replacements.tenantId = dateFilter.tenantId;
    }

    if (dateFilter.createdAt) {
      whereConditions.push('j."createdAt" BETWEEN :fromDate AND :toDate');
      replacements.fromDate = dateFilter.createdAt[Op.between][0];
      replacements.toDate = dateFilter.createdAt[Op.between][1];
    }

    const whereClause =
      whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const result = await this.sequelize.query(
      `
    SELECT
        u.id AS "userId",
        u."firstName",
        u."lastName",
        u.email,
        SUM(j."workQuantity") AS "totalWorkQuantity"
    FROM jobs j
    JOIN users u ON u.id = j."createdById"
    WHERE j."calculationUnitId" = 1
      ${dateFilter.tenantId ? 'AND j."tenantId" = :tenantId' : ''}
      ${dateFilter.createdAt ? 'AND j."createdAt" BETWEEN :fromDate AND :toDate' : ''}
    GROUP BY u.id, u."firstName", u."lastName", u.email
    ORDER BY "totalWorkQuantity" DESC
`,
      {
        replacements,
        type: QueryTypes.SELECT,
      });


    return result.map((row: any) => ({
      user: {
        id: row.userId,
        firstName: row.firstName,
        lastName: row.lastName,
        email: row.email,
      },
      value: parseFloat(row.totalWorkQuantity),
    }));
  }
}
