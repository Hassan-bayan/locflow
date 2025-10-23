import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { JobEntity } from '../entities/job.entity';
import { Attributes, WhereOptions } from 'sequelize';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';

@Injectable()
export class JobRepository extends BaseRepository<JobEntity> {
  constructor(
    @InjectModel(JobEntity)
    private readonly jobModel: typeof JobEntity,
  ) {
    super(jobModel);
  }

  async findJobDetails(
    filters: WhereOptions<Attributes<JobEntity>>,
  ): Promise<JobEntity> {
    const job = await this.jobModel.findOne({
      where: filters,
      include: [
        { association: 'service', attributes: ['id', 'name'] },
        { association: 'sourceLanguage', attributes: ['id', 'name', 'symbol'] },
        {
          association: 'targetLanguage',
          attributes: ['id', 'name', 'symbol'],
        },
        { association: 'calculationUnit', attributes: ['id', 'name'] },
        {
          association: 'users',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: [] },
          include: [
            {
              association: 'role',
              attributes: ['id', 'name'],
            },
          ],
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
          through: { attributes: [] },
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

    return job?.get({ plain: true }) ?? null;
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
}
