import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { ClientOfficeRepository } from '../repositories/client-office.repository';
import { UpdateClientOfficeDto } from '../dto/update-client-office.dto';
import { UserService } from '../../user/services/user.service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { LookupService } from '../../setting/lookup/lookup.service';
import { LookupTypeEnum } from '../../setting/lookup/enums/lookup.enum';
import { CurrencyService } from '../../setting/currency/currency.service';
import { CreateClientOfficeDto } from '../dto/create-client-office.dto';
import { ClientService } from './client.service';
import { WWCEntity } from '../entities/wwc-entity';
import { PaginationDto } from '../../../../app/shared/dtos/pagination.dto';
import { WWCRepository } from '../repositories/wwc.repository';

@Injectable()
export class ClientOfficeService extends BaseService {
  constructor(
    private readonly clientOfficeRepository: ClientOfficeRepository,
    private readonly userService: UserService,
    private readonly lookupService: LookupService,
    private readonly currencyService: CurrencyService,
    private readonly clientService: ClientService,
    private readonly wwcRepository: WWCRepository,
  ) {
    super(clientOfficeRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    clientOfficeDto: UpdateClientOfficeDto,
  ) {
    if (clientOfficeDto.accountManagerId) {
      await this.userService.findOneById(
        currentUser,
        clientOfficeDto.accountManagerId,
      );
    }

    if (clientOfficeDto.countryId) {
      await this.lookupService.findLookupBy(
        currentUser,
        clientOfficeDto.countryId,
        LookupTypeEnum.COUNTRY,
      );
    }

    if (clientOfficeDto.currencyId) {
      await this.currencyService.findOneById(
        currentUser,
        clientOfficeDto.currencyId,
      );
    }

    if (clientOfficeDto.clientId) {
      await this.clientService.findOneById(
        currentUser,
        clientOfficeDto.clientId,
      );
    }
  }

  async create(
    currentUser: CurrentUserDto,
    createClientOfficeDto: CreateClientOfficeDto,
  ) {
    const { tenantId, userId } = currentUser;
  
    const checkClient = await this.clientOfficeRepository.findOneBy({
      tenantId,
      clientId: createClientOfficeDto.clientId,
      name: createClientOfficeDto.name,
    });
  
    if (checkClient) {
      throw new BadRequestException('Name already exists');
    }
  
    await this.validate(currentUser, createClientOfficeDto);
  
    const { wwc, ...clientOfficeData } = createClientOfficeDto;
  
    const clientOffice = await this.clientOfficeRepository.create({
      ...clientOfficeData,
      tenantId,
      createdById: userId,
    });
  
    if (wwc?.length) {
      const wwcEntities = wwc.map((wwcData) => ({
        ...wwcData,
        clientOfficeId: clientOffice.id,
      }));
  
      await this.wwcRepository.bulkCreate(wwcEntities);
    }
  
    return clientOffice;
  }

  async findAllClientOffices(user: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId } = user;
    paginationDto.filters.push({ field: 'tenantId', value: tenantId });

    return await this.clientOfficeRepository.findAllBy(paginationDto, {
      relations: [{
        association: 'wwc',
        attributes: ['id', 'name', 'weight']
      },
      {
        association: 'priceList',
        attributes: ['id', 'name'],
        include: [
          {
            association: 'priceRate',
            attributes: ['id', 'unitPrice'],
            include: [
              {
                association: 'workUnit',
                attributes: ['id', 'name']
              },
              {
                association: 'sourceLanguage',
                attributes: ['id', 'name']
              },
              {
                association: 'targetLanguage',
                attributes: ['id', 'name']
              }]
          }
        ]
      },
      ]
    })
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateClientOfficeDto: UpdateClientOfficeDto,
  ) {
    const { tenantId, userId } = currentUser;

    const checkClient = await this.clientOfficeRepository.findOneBy(
      {
        uuid,
        tenantId,
      },
      { tracking: true },
    );
    if (!checkClient) {
      throw new NotFoundException('Client office not found');
    }

    await this.validate(currentUser, updateClientOfficeDto);

    Object.assign(checkClient, updateClientOfficeDto);

    return await this.clientOfficeRepository.save({ ...checkClient, updatedById: userId });
  }

  async findAllClientOfficeByClientId(
    currentUser: CurrentUserDto,
    clientId: number,
  ) {
    const { tenantId } = currentUser;
    const client = await this.clientOfficeRepository.findAll({
      where: {
        clientId,
        tenantId,
      },
      attributes: ['id', 'uuid', 'name', 'address'],
    });

    return client;
  }

  async findOneByUUid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;

    const data = await this.clientOfficeRepository.findOneBy(
      {
        uuid,
        tenantId,
      },
      {
        relations: [
          { association: 'currency', attributes: ['name', 'symbol'] },
          { association: 'country', attributes: ['name'] },
          {
            association: 'accountManager',
            attributes: ['firstName', 'lastName'],
          },
          { association: 'wwc', attributes: ['id', 'name', 'weight'] },
        ],
      },
    );

    if (!data) {
      throw new NotFoundException('Client office not found');
    }
    return data;
  }

  async getListPriceList(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;

    const data = await this.clientOfficeRepository.getClientOfficePriceList({
      tenantId,
      uuid,
    });

    if (!data) {
      throw new NotFoundException('Client Office not found');
    }

    return data;
  }
}
