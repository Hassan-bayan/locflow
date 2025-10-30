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
        { association: 'targetLanguage', attributes: ['id', 'name', 'symbol'] },
        { association: 'calculationUnit', attributes: ['id', 'name'] },
        {
          association: 'users',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: ['role'] },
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
        {
          association: 'lookups', // <-- added lookups
          attributes: ['id', 'name', 'lookupType'],
          through: { attributes: [] }, // hide junction table attributes
        },
      ],
    });

    const plain = job?.get({ plain: true }) ?? null;

    // Format users to include role properly
    if (plain && Array.isArray(plain.users)) {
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
        } as any;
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
}
