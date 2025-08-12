import { BaseRepository } from './base-repository';
import { BaseEntity } from './base-entity';
import { CurrentUserDto } from '../dtos/current-user.dto';
import { NotFoundException } from '@nestjs/common';
import { PaginationDto } from '../dtos/pagination.dto';

export abstract class BaseService {
  constructor(private readonly repository: BaseRepository<BaseEntity>) { }

  async findAll(currentUser: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId } = currentUser;
    if (tenantId) {
      paginationDto.filters.push({ field: 'tenantId', value: tenantId });
    }

    const client = await this.repository.findAllBy(paginationDto);
    return client;
  }

  async getListDropDown(
    currentUser: CurrentUserDto,
    paginationDto: PaginationDto,
  ) {
    const { tenantId } = currentUser;
    if (tenantId) {
      paginationDto.filters.push({ field: 'tenantId', value: tenantId });
    }

    // this will be overriden
    const list = await this.repository.findAllBy(paginationDto, {
      exclude: ['uuid', 'tenantId', 'createdAt', 'updatedAt', 'deletedAt'],
    });
    return list;
  }

  async findOneById(currentUser: CurrentUserDto, id: number) {
    const { tenantId } = currentUser;
    const query = { id };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }

    const data = await this.repository.findOneBy(query);
    if (!data) {
      throw new NotFoundException(`${this.repository.entityName} Not Found`);
    }
    return data;
  }

  async findOneByUUID(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const query = { uuid };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }

    const data = await this.repository.findOneBy(query);
    if (!data) {
      throw new NotFoundException(`${this.repository.entityName} Not Found`);
    }
    return data;
  }

  async findOneByIdWithoutTenancy(id: number) {
    const query = { id };

    const data = await this.repository.findOneBy(query);
    if (!data) {
      throw new NotFoundException(`${this.repository.entityName} Not Found`);
    }
    return data;
  }

  async delete(user: CurrentUserDto, uuid: string) {
    const { tenantId } = user;
    const query = { uuid };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }
    const result = await this.repository.delete({
      uuid,
      tenantId,
    });

    if (!result) {
      throw new NotFoundException(`${this.repository.entityName} Not Found`);
    }
  }

  async forceDelete(user: CurrentUserDto, uuid: string) {
    const { tenantId } = user;
    const query = { uuid };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }
    const lookup = await this.repository.forceDelete({
      uuid,
      tenantId,
    });

    if (!lookup) {
      throw new NotFoundException(`${this.repository.entityName} Not Found`);
    }
  }

  async restore(user: CurrentUserDto, uuid: string) {
    const { tenantId } = user;
    const query = { uuid };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }
    await this.repository.restore({
      uuid,
      tenantId,
    });
  }
}
