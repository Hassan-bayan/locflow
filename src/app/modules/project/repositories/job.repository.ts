import { Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../../app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { JobEntity } from '../entities/job.entity';
import { Attributes, WhereOptions } from 'sequelize';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { PriceRateEntity } from '../../finance/price-list/entities/price-rate.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { PaginationDto } from '../../../../app/shared/dtos/pagination.dto';
import { ExtendPaginationDto } from '../../../../app/shared/dtos/extend-pagination.dto';
import { TaskStatusTemplateEntity } from '../entities/task-status.entity';
import { ProjectStatusEnum } from '../enums/project-status.enum';
import { ProjectEntity } from '../entities/project.entity';
import { Op } from 'sequelize';

@Injectable()
export class JobRepository extends BaseRepository<JobEntity> {
  constructor(
    @InjectModel(JobEntity)
    private readonly jobModel: typeof JobEntity,
    @InjectModel(ProjectEntity)
    private readonly projectModel: typeof ProjectEntity
  ) {
    super(jobModel);
  }

  async findJobDetails(
    filters: WhereOptions<Attributes<JobEntity>>,
  ): Promise<any> {
    const job = await this.jobModel.findOne({
      where: filters,
      include: [
        { association: 'service', attributes: ['id', 'name'] },
        { association: 'sourceLanguage', attributes: ['id', 'name', 'symbol'] },
        { association: 'targetLanguage', attributes: ['id', 'name', 'symbol'] },
        { association: 'calculationUnit', attributes: ['id', 'name'] },
        {
          association: 'users',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: ['role'] },
          include: [{ association: 'role', attributes: ['id', 'name'] }],
        },
        {
          association: 'purchaseOrders',
          attributes: [
            'id',
            'code',
            'totalPrice',
            'attachmentUrl',
            'referenceLink',
          ],
          through: { attributes: ['jobPrice'] },
          include: [
            {
              model: CurrencyEntity,
              as: 'currency',
              attributes: ['name', 'symbol'],
            },
          ],
        },
        {
          association: 'lookups',
          attributes: ['id', 'name', 'lookupType'],
          through: { attributes: [] },
        },
      ],
    });

    if (!job) return null;

    const plain = job.get({ plain: true });

    const priceRate = await PriceRateEntity.findOne({
      where: {
        sourceLanguageId: job.sourceLanguageId,
        targetLanguageId: job.targetLanguageId,
        serviceId: job.serviceId,
        workUnitId: job.calculationUnitId,
      },
      attributes: ['unitPrice'],
      include: [
        {
          model: PriceListEntity,
          as: 'priceList',
          attributes: ['id', 'name'],
          include: [
            {
              model: CurrencyEntity,
              as: 'currency',
              attributes: ['name', 'symbol'],
            },
          ],
        },
      ],
    });

    plain.priceRate = priceRate
      ? {
        unitPrice: priceRate.unitPrice,
        currencyName: priceRate.priceList?.currency?.name ?? null,
        currencySymbol: priceRate.priceList?.currency?.symbol ?? null,
      }
      : null;

    if (Array.isArray(plain.users)) {
      plain.users = plain.users.map((u: any) => {
        const junctionKey = Object.keys(u).find(
          (k) => typeof u[k] === 'object' && !['role'].includes(k),
        );
        const junctionRole =
          junctionKey && u[junctionKey] ? u[junctionKey].role : undefined;
        const userRoleName = u?.role?.name;
        return {
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          email: u.email,
          role: junctionRole ?? userRoleName ?? null,
        };
      });
    }

    return plain;
  }


  async findJobsByProjectId(id: number): Promise<JobEntity[]> {
    const jobs = await this.jobModel.findAll({
      where: {
        id,
      },
      // include: [
      //   { association: 'service', attributes: ['id', 'name'] },
      //   { association: 'calculationUnit', attributes: ['id', 'name'] },
      //   {
      //     association: 'sourceLanguage',
      //     attributes: ['id', 'name', 'symbol'],
      //   },
      //   {
      //     association: 'targetLanguages',
      //     attributes: ['id', 'name', 'symbol'],
      //   },
      // ],
    });
    return jobs;
  }

  async getUserJobs(
    userId: number,
    paginationDto: PaginationDto,
    extendPaginationDto: ExtendPaginationDto = {
      relations: [],
      select: [],
      exclude: [],
      softDelete: false,
      groupBy: [],
    },
  ) {
    const relations = [
      {
        association: 'users',
        where: { id: userId },
        required: true,
        attributes: [],
        through: { attributes: [] },
      },
      {
        association: 'tasks',
        attributes: ['id', 'uuid', 'name', 'startDate', 'endDate', 'statusId'],
        required: false,
        include: [
          {
            model: TaskStatusTemplateEntity,
            as: 'status',
            attributes: ['id', 'name'],
          },
        ],
      },
      {
        association: 'project',
        attributes: ['id', 'name', 'uuid'],
      },
      ...(extendPaginationDto.relations || []),
    ];

    const updatedExtendPaginationDto: ExtendPaginationDto = {
      ...extendPaginationDto,
      relations,
      select: ['id', 'uuid', 'name', 'startDate', 'endDate'],
    };

    return await this.findAllBy(paginationDto, updatedExtendPaginationDto);
  }
}
