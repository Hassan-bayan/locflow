import { BadRequestException, Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { ProjectEntity } from '../entities/project.entity';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';
import { Op } from 'sequelize';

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
                }
              ]
            }
          ]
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
              attributes: ['id', 'attrValue']
            }
          ]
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
          attributes: ['email', 'firstName', 'lastName'],
          through: { attributes: [] },
        },
      ],
    });
    return project?.get({ plain: true }) ?? null;
  }


  async getProjectJobs({
    uuid,
    tenantId,
    filters,
  }: {
    uuid: string;
    tenantId: number;
    filters?: {
      startDate?: string;
      endDate?: string;
      sourceLanguageId?: number;
      targetLanguageId?: number;
    };
  }) {
    const jobWhere: WhereOptions = {};

   if (filters?.startDate) {
    const date = new Date(filters.startDate);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid startDate format: ${filters.startDate}`);
    }
    const startOfDay = new Date(date.setUTCHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setUTCHours(23, 59, 59, 999));

    jobWhere.startDate = {
      [Op.gte]: startOfDay,
      [Op.lte]: endOfDay,
    };
  }

  if (filters?.endDate) {
    const date = new Date(filters.endDate);
    if (isNaN(date.getTime())) {
      throw new BadRequestException(`Invalid endDate format: ${filters.endDate}`);
    }
    const startOfDay = new Date(date.setUTCHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setUTCHours(23, 59, 59, 999));

    jobWhere.endDate = {
      [Op.gte]: startOfDay,
      [Op.lte]: endOfDay,
    };
  }

    if (filters?.sourceLanguageId) {
      jobWhere.sourceLanguageId = filters.sourceLanguageId;
    }

    if (filters?.targetLanguageId) {
      jobWhere.targetLanguageId = filters.targetLanguageId;
    }

    const project = await this.projectModel.findOne({
      where: { uuid, tenantId },
      include: [
        {
          association: 'jobs',
          attributes: ['id', 'uuid', 'name', 'startDate', 'endDate'],
          where: jobWhere,
          required: false,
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
        },
      ],
      attributes: ['id', 'name'],
    });

    return project?.get({ plain: true }) ?? null;
  }

}
