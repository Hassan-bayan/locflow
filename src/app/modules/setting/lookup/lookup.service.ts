import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { LookupRepository } from './repositories/lookup.repository';
import { LookupPaginationDto } from './dto/lookup-pagination.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { LookupTypeEnum } from './enums/lookup.enum';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class LookupService extends BaseService {
  constructor(private readonly lookupRepository: LookupRepository) {
    super(lookupRepository);
  }

  async create(user: CurrentUserDto, createLookupDto: CreateLookupDto) {
    const { tenantId } = user;
    const checkIfExsists = await this.lookupRepository.findOneBy({
      name: createLookupDto.name,
      lookupType: createLookupDto.lookupType,
      tenantId,
    });

    if (checkIfExsists) {
      throw new BadRequestException('Name already exsists');
    }

    return await this.lookupRepository.create({
      ...createLookupDto,
      // tenantId,
    });
  }

  async findAll(user: CurrentUserDto, paginationDto: LookupPaginationDto) {
    const { tenantId } = user;
    paginationDto.filters.push(
      { field: 'tenantId', value: tenantId },
      {
        field: 'lookupType',
        value: paginationDto.lookupType,
      },
    );

    const lookups = await this.lookupRepository.findAllBy(paginationDto);
    return lookups;
  }

  async getCountries() {
    const countries = await this.lookupRepository.getCountries();

    return countries;
  }
  async getlistLookups(user: CurrentUserDto) {
    const { tenantId } = user;
    const lookups = await this.lookupRepository.getListLookups({ tenantId });

    return lookups;
  }

  async findOne(user: CurrentUserDto, id: string) {
    const { tenantId } = user;
    const lookup = await this.lookupRepository.findOneBy({
      id,
    });

    if (!lookup || lookup.tenantId !== tenantId) {
      throw new NotFoundException('Lookup not found');
    }

    return lookup;
  }

  async findLookupBy(
    currentUser: CurrentUserDto,
    id: number,
    lookupType: LookupTypeEnum,
  ) {
    const { tenantId } = currentUser;
    const lookup = await this.lookupRepository.findOneBy({
      // tenantId,
      id,
      lookupType,
    });

    if (!lookup) {
      throw new NotFoundException(`${lookupType} not found`);
    }

    return lookup;
  }

  async update(
    user: CurrentUserDto,
    id: number,
    updateLookupDto: UpdateLookupDto,
  ) {
    const { tenantId } = user;
    const lookup = await this.lookupRepository.findOneBy(
      { id },
      { tracking: true },
    );

    if (!lookup || lookup.tenantId !== tenantId) {
      throw new NotFoundException('Lookup not found');
    }
    Object.assign(lookup, updateLookupDto);
    return await this.lookupRepository.save(lookup);
  }
}
