import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { ProjectEntity } from '../entities/project.entity';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';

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

  async getProjectJobs(filters: WhereOptions<Attributes<ProjectEntity>>) {
    const project = await this.projectModel.findOne({
      where: filters,
      include: [
        {
          association: 'jobs',
          attributes: ['id', 'uuid', 'name', 'startDate', 'endDate'],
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
