import { Injectable } from '@nestjs/common';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { VendorEntity } from '../entities/vendor.entity';
import { Attributes, WhereOptions, Op } from 'sequelize';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldEntity } from 'src/app/shared/entities/customFields.entity';
import { PaginationDto } from '../../../shared/dtos/pagination.dto';
import { ExtendPaginationDto } from '../../../shared/dtos/extend-pagination.dto';

@Injectable()
export class VendorRepository extends BaseRepository<VendorEntity> {
  constructor(
    @InjectModel(VendorEntity)
    private readonly vendorModel: typeof VendorEntity,
  ) {
    super(vendorModel);
  }

  async findAllBy(
    paginationDto: PaginationDto,
    extendPaginationDto: ExtendPaginationDto = {
      relations: [],
      select: [],
      exclude: [],
      softDelete: false,
      groupBy: [],
    },
  ) {
    let hasToolIdFilter = false;
    const toolIdFilters = [];

    if (paginationDto.filters && paginationDto.filters.length > 0) {
      const otherFilters = [];

      paginationDto.filters.forEach((filter) => {
        if (filter.field === 'toolId') {
          hasToolIdFilter = true;
          toolIdFilters.push(filter);
        } else {
          if (filter.field === 'languages' && !filter.operator) {
            otherFilters.push({
              ...filter,
              operator: 'contains',
            });
          } else {
            otherFilters.push(filter);
          }
        }
      });

      paginationDto.filters = otherFilters;
    }

    if (hasToolIdFilter) {
      const updatedExtendPaginationDto = {
        ...extendPaginationDto,
        relations: [...(extendPaginationDto.relations || [])],
      };

      const toolsWhere = {};
      toolIdFilters.forEach((filter) => {
        const { value, operator } = filter;
        if (!operator || operator === 'equals') {
          toolsWhere['id'] = value;
        } else if (operator === 'contains' || operator === 'in') {
          toolsWhere['id'] = {
            [Op.in]: Array.isArray(value) ? value : [value],
          };
        }
      });

      const toolsAssociation = {
        association: 'tools',
        where: toolsWhere,
        required: true,
        attributes: [],
      };

      updatedExtendPaginationDto.relations.push(toolsAssociation);

      return super.findAllBy(paginationDto, updatedExtendPaginationDto);
    }

    return super.findAllBy(paginationDto, extendPaginationDto);
  }

  async listVendorEdu(filters: WhereOptions<Attributes<VendorEntity>>) {
    const vendor = await this.vendorModel.findOne({
      where: filters,
      include: [{ association: 'education' }],
    });

    return vendor?.get({ plain: true }) ?? null;
  }

  async listVendorField(filters: WhereOptions<Attributes<VendorEntity>>) {
    const vendor = await this.vendorModel.findOne({
      where: filters,
      include: [{ association: 'field' }],
    });

    return vendor?.get({ plain: true }) ?? null;
  }

  async vendorDetails(
    filters: WhereOptions<Attributes<VendorEntity>>,
  ): Promise<VendorEntity> {
    const vendor = await this.vendorModel.findOne({
      where: filters,
      attributes: [
        'id',
        'uuid',
        'name',
        'type',
        'email',
        'contactNumber',
        'note',
        'position',
        'status',
        'countryId',
        'languages',
        'paymentTerms',
        'agreedToTermsAndNDA',
        'isoCompliance',
        'bankDetails',
        'userId',
        'createdAt',
        'updatedAt',
      ],
      include: [
        {
          association: 'country',
          attributes: ['id', 'name'],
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
                modelName: 'Vendor',
              },
              required: true,
              attributes: ['name', 'dataType'],
            },
          ],
          attributes: ['id', 'attrValue'],
        },
        {
          association: 'priceList',
          attributes: ['id', 'name', 'uuid'],
          include: [
            {
              association: 'priceRate',
              attributes: ['id', 'unitPrice', 'uuid'],
              include: [
                {
                  association: 'workUnit',
                  attributes: ['id', 'name'],
                },
                {
                  association: 'sourceLanguage',
                  attributes: ['id', 'name'],
                },
                {
                  association: 'targetLanguage',
                  attributes: ['id', 'name'],
                },
                {
                  association: 'service',
                  attributes: ['id', 'name'],
                },
                {
                  association: 'specialization',
                  attributes: ['id', 'name'],
                },
                {
                  association: 'accounts',
                  attributes: ['id', 'name'],
                },
              ],
            },
            {
              association: 'currency',
              attributes: ['id', 'name', 'symbol'],
            },
          ],
        },
        {
          association: 'education',
          attributes: [
            'id',
            'uuid',
            'organization',
            'fieldOfStudy',
            'degree',
            'grade',
            'from',
            'to',
          ],
        },
        {
          association: 'tools',
          attributes: ['id', 'uuid', 'name', 'active'],
        },
        {
          association: 'field',
          attributes: [
            'id',
            'uuid',
            'yearOfExperience',
            'experienceLevel',
            'wordCount',
          ],
          include: [
            {
              association: 'accounts',
              attributes: ['id', 'uuid', 'name', 'lookupType'],
            },
            {
              association: 'specialization',
              attributes: ['id', 'uuid', 'name', 'lookupType'],
            },
          ],
        },
      ],
    });

    return vendor?.get({ plain: true }) ?? null;
  }

  async getVendorPriceList(filters: WhereOptions<VendorEntity>) {
    const data = await this.vendorModel.findOne({
      where: filters,
      attributes: ['id', 'uuid', 'name', 'position', 'status'],
      include: [
        {
          association: 'priceList',
          attributes: ['name'],
          include: [
            { association: 'currency', attributes: ['name', 'symbol'] },
            {
              association: 'priceRate',
              attributes: ['unitPrice'],
              include: [
                { association: 'workUnit', attributes: ['name'] },
                { association: 'sourceLanguage', attributes: ['name'] },
                { association: 'targetLanguage', attributes: ['name'] },
                { association: 'service', attributes: ['name'] },
                { association: 'specialization', attributes: ['name'] },
                { association: 'accounts', attributes: ['name'] },
              ],
            },
          ],
        },
      ],
    });

    return data;
  }
  async getPositions() {
    const positions = await this.vendorModel.findAll({
      attributes: [
        [
          this.vendorModel.sequelize.fn(
            'DISTINCT',
            this.vendorModel.sequelize.col('position'),
          ),
          'position',
        ],
      ],
      where: {
        position: { [Op.ne]: null },
      },
      raw: true,
    });
    return positions;
  }
}
