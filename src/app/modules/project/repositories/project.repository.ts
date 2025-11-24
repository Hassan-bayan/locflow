import { BadRequestException, Injectable } from '@nestjs/common';
import { BaseRepository } from '../../../../app/shared/classes/base-repository';
import { ProjectEntity } from '../entities/project.entity';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, Sequelize, WhereOptions } from 'sequelize';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';
import { Op, Order } from 'sequelize';

@Injectable()
export class ProjectRepository extends BaseRepository<ProjectEntity> {
  constructor(
    @InjectModel(ProjectEntity)
    private readonly projectModel: typeof ProjectEntity,
  ) {
    super(projectModel);
  }

  async projectDetails(
    filters: WhereOptions<Attributes<ProjectEntity>>,
  ): Promise<ProjectEntity> {
    const project = await this.projectModel.findOne({
      where: filters,
      include: [
        {
          association: 'clientOffice',
          attributes: ['id', 'name'],
          include: [
            {
              association: 'priceList',
              attributes: ['id', 'name'],
              include: [
                {
                  association: 'currency',
                  attributes: ['name', 'symbol'],
                },
              ],
            },
          ],
        },
        {
          association: 'specialization',
          attributes: ['id', 'name'],
        },
        { association: 'attachments' },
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
                modelName: 'Project',
              },
              required: true,
              attributes: ['name', 'dataType'],
            },
          ],
          attributes: ['id', 'attrValue'],
        },
        {
          association: 'users',
          attributes: ['id', 'firstName', 'lastName', 'email'],
          through: { attributes: ['role'] },
        },
      ],
    });
    const plain = project?.get({ plain: true }) ?? null;
    if (plain && Array.isArray(plain.users)) {
      plain.users = plain.users.map((u: any) => {
        const junctionKey = Object.keys(u).find(
          (k) => typeof u[k] === 'object' && !['role'].includes(k),
        );
        const junctionRole =
          junctionKey && u[junctionKey] ? u[junctionKey].role : undefined;
        return {
          id: u.id,
          email: u.email,
          firstName: u.firstName,
          lastName: u.lastName,
          role: junctionRole ?? null,
        } as any;
      });
    }

    return plain;
  }

  async getProjectJobs({
    uuid,
    tenantId,
    filters,
    page = 1,
    limit = 25,
    search,
    searchBy,
    orderBy,
    order,
  }: {
    uuid: string;
    tenantId: number;
    filters?: {
      startDate?: string;
      endDate?: string;
      sourceLanguageId?: number;
      targetLanguageId?: number;
    };
    page?: number;
    limit?: number;
    search?: string;
    searchBy?: string;
    orderBy?: string;
    order?: string;
  }) {
    const jobWhere: WhereOptions = {};

    // ✅ Date filters
    if (filters?.startDate) {
      const date = new Date(filters.startDate);
      if (isNaN(date.getTime())) {
        throw new BadRequestException(`Invalid startDate format: ${filters.startDate}`);
      }
      jobWhere.startDate = { [Op.gte]: date };
    }

    if (filters?.endDate) {
      const date = new Date(filters.endDate);
      if (isNaN(date.getTime())) {
        throw new BadRequestException(`Invalid endDate format: ${filters.endDate}`);
      }
      jobWhere.endDate = { [Op.lte]: date };
    }

    // ✅ Language filters
    if (filters?.sourceLanguageId) {
      jobWhere.sourceLanguageId = filters.sourceLanguageId;
    }
    if (filters?.targetLanguageId) {
      jobWhere.targetLanguageId = filters.targetLanguageId;
    }

    // ✅ Search filter
    if (search && searchBy) {
      jobWhere[searchBy] = { [Op.iLike]: `%${search}%` };
    }

    // ✅ Order
    const orderClause: Order = orderBy
      ? [[orderBy, order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']]
      : [['id', 'ASC']];

    // ✅ Pagination
    const offset = (page - 1) * limit;

    // ✅ Query with jobs
    const project = await this.projectModel.findOne({
      where: { uuid, tenantId },
      attributes: ['id', 'name'],
      include: [
        {
          association: 'jobs',
          attributes: ['id', 'uuid', 'name', 'startDate', 'endDate'],
          where: jobWhere,
          required: false,
          separate: true,
          limit,
          offset,
          order: orderClause,
          include: [
            {
              association: 'sourceLanguage',
              attributes: ['id', 'name', 'symbol', 'ISOCode2L', 'ISOCode3L'],
            },
            {
              association: 'targetLanguage',
              attributes: ['id', 'name', 'symbol', 'ISOCode2L', 'ISOCode3L'],
            },
          ],
        } as any, // 👈 cast fixes TS error
      ],
    });




    return project?.get({ plain: true }) ?? null;
  }

  async getUserProjectsStats(
    userId: number,
    tenantId?: number,
    startDate?: string,
    endDate?: string,
  ): Promise<{ grouped: UserProjectStatsGrouped[]; delayedCount: number }> {

    const whereCondition: any = {
      deletedAt: null,
      createdById: userId,
    };

    if (tenantId) whereCondition.tenantId = tenantId;
    if (startDate && endDate) whereCondition.deadline = { [Op.between]: [startDate, endDate] };
    else if (startDate) whereCondition.deadline = { [Op.gte]: startDate };
    else if (endDate) whereCondition.deadline = { [Op.lte]: endDate };

    const grouped = await this.projectModel.findAll({
      attributes: [
        'status',
        [Sequelize.fn('COUNT', Sequelize.col('status')), 'count'],
      ],
      where: whereCondition,
      group: ['status'],
      raw: true,
    });

    const groupedTyped: UserProjectStatsGrouped[] = (grouped as any).map((g: any) => ({
      status: g.status,
      count: Number(g.count),
    }));

    const delayedCount = await this.projectModel.count({
      where: {
        ...whereCondition,
        isDelayed: true,
      },
    });

    return { grouped: groupedTyped, delayedCount };
  }

}

interface UserProjectStatsGrouped {
  status: string;
  count: number;
}