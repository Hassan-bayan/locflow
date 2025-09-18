import {
  Attributes,
  FindOptions,
  Model,
  ModelStatic,
  Sequelize,
  Transaction,
  WhereOptions,
} from 'sequelize';
import { ExtendPaginationDto } from '../dtos/extend-pagination.dto';
import { PaginationDto } from '../dtos/pagination.dto';
import { Op } from 'sequelize';
import { MakeNullishOptional } from 'sequelize/types/utils';
import { QueryOptionDto } from '../dtos/query-option.dto';
import { singular } from 'pluralize';

export abstract class BaseRepository<T extends Model> {
  public readonly entityName: string;
  constructor(private model: ModelStatic<T>) {
    this.entityName =
      model.name.charAt(0).toUpperCase() + singular(model.name).slice(1);
  }

  async findAndCountAll(findOptions: FindOptions = {}) {
    return this.model.findAndCountAll(findOptions);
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
    const { page, limit, search, searchBy, orderBy, order, filters } =
      paginationDto;
    const { softDelete, relations, select, exclude } = extendPaginationDto;

    const offset = (page - 1) * limit;
    const queryBuilder = {
      where: {},
      limit,
      offset,
      paranoid: !softDelete,
      include: [],
      attributes: null,
    };

    // Apply search filter
    if (search) {
      queryBuilder.where[searchBy] = { [Op.iLike]: `%${search}%` };
    }

    if (select && select.length) {
      queryBuilder.attributes = select;
    }

    if (exclude && exclude.length) {
      const include = queryBuilder.attributes;
      queryBuilder.attributes = {};
      queryBuilder.attributes['include'] = include;
      queryBuilder.attributes['exclude'] = exclude;
    }

    if (relations && relations.length > 0) {
      relations.forEach((opt) => queryBuilder.include.push(opt));
    }

    // Apply filters
    if (filters && filters.length > 0) {
      filters.map((opt) => {
        const { field, value, operator } = opt;

        if (!operator || operator === 'equals') {
          if (field === 'createdAt' || field === 'updatedAt') {
            const dateValue = new Date(value);
            if (!isNaN(dateValue.getTime())) {
              const startOfDay = new Date(dateValue);
              startOfDay.setUTCHours(0, 0, 0, 0);
              const nextDay = new Date(dateValue);
              nextDay.setUTCDate(nextDay.getUTCDate() + 1);
              nextDay.setUTCHours(0, 0, 0, 0);

              queryBuilder.where[field] = {
                [Op.and]: [{ [Op.gte]: startOfDay }, { [Op.lt]: nextDay }],
              };
            } else {
              queryBuilder.where[field] = value;
            }
          } else {
            queryBuilder.where[field] = value;
          }
        } else if (operator === 'contains') {
          if (typeof value === 'string') {
            queryBuilder.where[field] = { [Op.overlap]: [value] };
          } else if (Array.isArray(value)) {
            queryBuilder.where[field] = { [Op.overlap]: value };
          } else {
            queryBuilder.where[field] = { [Op.iLike]: `%${value}%` };
          }
        } else if (operator === 'greaterThan') {
          queryBuilder.where[field] = { [Op.gt]: value };
        } else if (operator === 'lessThan') {
          queryBuilder.where[field] = { [Op.lt]: value };
        } else if (operator === 'greaterThanOrEqual') {
          queryBuilder.where[field] = { [Op.gte]: value };
        } else if (operator === 'lessThanOrEqual') {
          queryBuilder.where[field] = { [Op.lte]: value };
        } else if (operator === 'dateEquals') {
          const dateValue = new Date(value);

          if (!isNaN(dateValue.getTime())) {
            const startOfDay = new Date(dateValue);
            startOfDay.setUTCHours(0, 0, 0, 0);
            const nextDay = new Date(dateValue);
            nextDay.setUTCDate(nextDay.getUTCDate() + 1);
            nextDay.setUTCHours(0, 0, 0, 0);

            queryBuilder.where[field] = {
              [Op.and]: [{ [Op.gte]: startOfDay }, { [Op.lt]: nextDay }],
            };
          } else {
            queryBuilder.where[field] = value;
          }
        } else if (operator === 'exactMatch') {
          queryBuilder.where[field] = value;
        } else if (operator === 'jsonArrayContainsObject') {
          const jsonPath = (opt as any).jsonPath;

          if (jsonPath) {
            const condition = Sequelize.literal(
              `"${field}"::jsonb @> '[{"${jsonPath}": "${value}"}]'`,
            );

            if (!queryBuilder.where[Op.and]) {
              queryBuilder.where[Op.and] = [];
            }
            queryBuilder.where[Op.and].push(condition);
          }
        } else {
          queryBuilder.where[field] = value;
        }
      });
    }
    // Apply order by and direction
    if (orderBy) {
      queryBuilder['order'] = [[orderBy, order || 'ASC']];
    }

    const countOptions: any = {
      where: queryBuilder.where,
      paranoid: !softDelete,
    };

    // If we have required joins (like tool filtering), include them in count
    if (queryBuilder.include && queryBuilder.include.length > 0) {
      const requiredIncludes = queryBuilder.include.filter(
        (inc: any) => inc.required,
      );
      if (requiredIncludes.length > 0) {
        countOptions.include = requiredIncludes;
        countOptions.distinct = true;
      }
    }

    const countResult = await this.model.count(countOptions);
    const totalCount =
      typeof countResult === 'number' ? countResult : countResult.length;

    const result = await this.model.findAll(queryBuilder);
    const totalPage = Math.ceil(totalCount / limit);

    return {
      data: result ?? [],
      totalCount,
      totalPage,
    };
  }

  async findAll(findOptions: FindOptions = {}) {
    return this.model.findAll(findOptions);
  }

  async create(
    entity: MakeNullishOptional<T>,
    options?: { transaction?: Transaction },
  ) {
    return await this.model.create(entity, options);
  }

  async bulkCreate(
    entities: Array<any>,
    options?: { transaction?: Transaction },
  ) {
    return await this.model.bulkCreate(entities, options); // Pass options here
  }

  async findOneBy(
    filters: WhereOptions<Attributes<T>>,
    queryOption: QueryOptionDto = {
      tracking: false,
      include: [],
      exclude: [],
      relations: null,
      softDelete: false,
    },
  ) {
    const { exclude, include, tracking, relations, softDelete } = queryOption;

    const entity = await this.model.findOne({
      where: filters,
      include: relations,
      attributes: {
        include,
        exclude,
      },
      paranoid: !softDelete,
    });

    if (tracking) {
      return entity;
    }

    return entity ? entity.get({ plain: true }) : null;
  }

  async findOneById(id: number) {
    return await this.model.findByPk(id);
  }

  async findOne(
    filters: WhereOptions<Attributes<T>>,
    findOptions: FindOptions<Attributes<T>> = {},
  ) {
    return this.model.findOne({
      where: filters,
      ...findOptions,
    });
  }

  async update(
    filter: WhereOptions<Attributes<T>>,
    entity: Partial<Attributes<T>>,
  ) {
    const updateEntity = await this.model.update(entity, {
      returning: true,
      where: filter,
    });
    return updateEntity[1][0];
  }

  async delete(filters: WhereOptions<Attributes<T>>): Promise<number> {
    return await this.model.destroy({
      where: filters,
    });
  }

  async forceDelete(filters: WhereOptions<Attributes<T>>) {
    const entity = await this.model.destroy({
      where: filters,
      force: true,
    });
    return entity;
  }

  async restore(filters: WhereOptions<Attributes<T>>) {
    await this.model.restore({
      where: filters,
    });
  }

  async save(entity: T) {
    const newEntity = await entity.save();
    return newEntity?.get({ plain: true });
  }

  async deleteEntity(entity: T) {
    await entity.destroy();
  }

  async count(filters: WhereOptions<Attributes<T>> = {}): Promise<number> {
    return this.model.count({ where: filters });
  }
}
