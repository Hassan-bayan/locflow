import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateClientDto } from '../dto/create-client.dto';
import { UpdateClientDto } from '../dto/update-client.dto';
import { ClientRepository } from '../repositories/client.repository';
import { PaginationDto } from '../../../../app/shared/dtos/pagination.dto';
import { UpdateClientSettingDto } from '../dto/update-client-setting.dto';
import { UserService } from '../../user/services/user.service';
import { CurrencyService } from '../../setting/currency/currency.service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { LookupService } from '../../setting/lookup/lookup.service';
import { LookupTypeEnum } from '../../setting/lookup/enums/lookup.enum';
import { ContactRepository } from '../../setting/contact/contact.repository';
import { ContactTypeEnum } from '../../setting/contact/enums/contact-type.enum';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { ClientOfficeRepository } from '../repositories/client-office.repository';
import { AddOnesService } from '../../../../app/shared/utils/addOnesService';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldsService } from '../../setting/custom-fields/custom-fields.service';
import { CustomFieldsValueRepository } from '../../setting/custom-fields/repositories/custom-fields-values.repository';
import { CustomFieldEntity } from '../../../../app/shared/entities/customFields.entity';
import { WWCRepository } from '../repositories/wwc.repository';
import { WWCEntity } from '../entities/wwc-entity';
import { ClientEntity } from '../entities/client.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { PriceRateEntity } from '../../finance/price-list/entities/price-rate.entity';
import { CalculationUnitEntity } from '../../setting/calculation-unit/entities/calculation-unit.entity';
import { LanguageEntity } from '../../setting/language/entities/language.entity';
import { ServiceEntity } from '../../setting/service/entities/service.entity';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';
import { ClientOfficeEntity } from '../entities/client-office.entity';
import { PurchaseOrder } from '../../finance/purchase-order/entities/purchase-order.entity';
import { Sequelize, Op, Order } from 'sequelize';

@Injectable()
export class ClientService extends BaseService {
  constructor(
    private readonly clientRepository: ClientRepository,
    private readonly contactRepository: ContactRepository,
    private readonly lookupService: LookupService,
    private readonly userService: UserService,
    private readonly currencyService: CurrencyService,
    private readonly clientOfficeRepository: ClientOfficeRepository,
    private readonly wwcRepository: WWCRepository,
    private readonly addOnesService: AddOnesService,
    private readonly customFieldsService: CustomFieldsService,
    private readonly customFieldValueRepository: CustomFieldsValueRepository
  ) {
    super(clientRepository);
  }

  async create(user: CurrentUserDto, createClientDto: CreateClientDto) {
    const { tenantId, userId } = user;

    const checkIfExists = await this.clientRepository.findOneBy({
      tenantId,
      name: createClientDto.name,
    });

    if (checkIfExists) {
      throw new BadRequestException(`Name already exists.`);
    }

    if (createClientDto.countryId) {
      await this.lookupService.findLookupBy(
        user,
        createClientDto.countryId,
        LookupTypeEnum.COUNTRY,
      );
    }

    // const currency = await this.currencyService.findOneBy({
    //   field: 'default',
    //   value: true,
    // });

    const client = await this.clientRepository.create({
      ...createClientDto,
      // tenantId,
      // currencyId: currency.id,
      // createdById: userId,
    });

    let clientOfficeIds: number[] = [];

    if (createClientDto.clientOffices?.length) {
      const savedOffices = await Promise.all(
        createClientDto.clientOffices.map((office) => {
          const mappedWWC = office.wwc?.map((wwc) => ({
            ...wwc,
            clientOfficeId: undefined,
          })) as WWCEntity[];

          return this.clientOfficeRepository.create({
            ...office,
            tenantId,
            clientId: client.id,
            wwc: mappedWWC,
          });
        }),
      );
      clientOfficeIds = savedOffices.map((office) => office.id);
    } else {
      const mainOffice = await this.clientOfficeRepository.create({
        name: 'Main Office',
        countryId: createClientDto?.countryId,
        tenantId,
        clientId: client.id,
        default: true,
      });
      clientOfficeIds = [mainOffice.id];
    }

    if (createClientDto.clientOffices) {
      await Promise.all(
        createClientDto.clientOffices.map((office, index) => {
          if (office.wwc?.length) {
            const clientOfficeId = clientOfficeIds[index];
            return Promise.all(
              office.wwc.map((wwc) =>
                this.wwcRepository.create({
                  ...wwc,
                  clientOfficeId,
                }),
              ),
            );
          }
        }),
      );
    }

    if (createClientDto.customFieldValues?.length) {
      await this.customFieldsService.createCustomField({
        customFieldValues: createClientDto.customFieldValues,
        entityId: client.id,
        model: CustomFieldValueEntity,
      });
    }

    return client;
  }

  async findAllClients(user: CurrentUserDto, paginationDto: PaginationDto) {
    // only show the clients where has projects with my brand as pm or brand manager
    const client = await ClientEntity.findAll({})
  }

  async findOneDetails(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;

    const filters: any = { uuid };
    if (tenantId) {
      filters.tenantId = tenantId;
    }

    const client = await this.clientRepository.findClientDetails(filters);

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    return client;
  }


  async clientPriceList(user: CurrentUserDto, uuid: string) {
    const client = await ClientEntity.findOne({
      where: { uuid, tenantId: user.tenantId },
      include: [
        {
          model: PriceListEntity,
          as: 'priceLists',
          attributes: ['name'],
          required: false,
          include: [
            {
              model: CurrencyEntity,
              as: 'currency',
              attributes: ['name']
            },
            {
              model: PriceRateEntity,
              as: 'priceRate',
              attributes: ['unitPrice'],
              include: [
                {
                  model: LanguageEntity,
                  as: 'sourceLanguage',
                  attributes: ['name']
                },
                {
                  model: LanguageEntity,
                  as: 'targetLanguage',
                  attributes: ['name']
                },
                {
                  model: ServiceEntity,
                  as: 'service',
                  attributes: ['name']
                },
                {
                  model: CalculationUnitEntity,
                  as: 'workUnit',
                  attributes: ['name', 'exchangeRatio', 'type']
                },
                {
                  model: LookupEntity,
                  as: 'specialization',
                  attributes: ['name']
                },
                {
                  model: LookupEntity,
                  as: 'accounts',
                  attributes: ['name']
                }
              ]
            }
          ]
        }
      ]
    });

    return client;
  }

  async findClientByNameOrCreate(
    currentUser: CurrentUserDto,
    name: string,
    createClientDto: CreateClientDto,
  ) {
    const { tenantId } = currentUser;
    const client = await this.clientRepository.findOneBy({
      name,
      tenantId,
    });

    if (!client) {
      return await this.create(currentUser, createClientDto);
    }

    return client;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateClientDto: UpdateClientDto,
  ) {
    const { tenantId, userId } = currentUser;

    const client = await this.clientRepository.findOneBy(
      { uuid, tenantId },
      { tracking: true },
    );

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    if (updateClientDto.countryId) {
      await this.lookupService.findLookupBy(
        currentUser,
        updateClientDto.countryId,
        LookupTypeEnum.COUNTRY,
      );
    }

    Object.assign(client, updateClientDto, { updatedById: userId });

    if (updateClientDto.customFieldValues && updateClientDto.customFieldValues.length > 0) {
      const customFieldUpdatePromises = updateClientDto.customFieldValues.map(
        async (customField) => {
          const customFieldValue = await CustomFieldValueEntity.findOne({
            where: { id: customField.id },
            include: [
              {
                model: CustomFieldEntity,
                as: 'customField',
                required: true,
              },
            ],
          });

          if (!customFieldValue) {
            throw new NotFoundException(`Custom field value not found for ID ${customField.id}`);
          }

          if (customFieldValue.customField.modelName !== 'Client') {
            throw new ForbiddenException(
              `Custom field is not associated with 'Client' model`,
            );
          }

          customFieldValue.attrValue = customField.attrValue;
          return this.customFieldValueRepository.save(customFieldValue);
        },
      );

      await Promise.all(customFieldUpdatePromises);
    }

    return await this.clientRepository.save(client);
  }



  async updateClientSetting(
    currentUser: CurrentUserDto,
    uuid: string,
    updateClientSettingDto: UpdateClientSettingDto,
  ) {
    const { tenantId, userId } = currentUser;
    const client = await this.clientRepository.findOneBy(
      { uuid, tenantId },
      { tracking: true },
    );

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    if (updateClientSettingDto.accountManagerId) {
      await this.userService.findOneById(
        currentUser,
        updateClientSettingDto.accountManagerId,
      );
    }

    if (updateClientSettingDto.salesPersonId) {
      await this.userService.findOneById(
        currentUser,
        updateClientSettingDto.salesPersonId,
      );
    }

    if (updateClientSettingDto.currencyId) {
      await this.currencyService.findOneById(
        currentUser,
        updateClientSettingDto.currencyId,
      );
    }

    Object.assign(client, updateClientSettingDto);
    return await this.clientRepository.save({ ...client, updatedById: userId });
  }

  async findAllWithPoCount(user: CurrentUserDto, paginationDto: PaginationDto) {
    const { page, limit, search, searchBy, orderBy, order } = paginationDto;
    const offset = (page - 1) * limit;

    const where: any = { tenantId: Number(user.tenantId) };

    if (search && searchBy) {
      where[searchBy] = {
        [Op.iLike]: `%${search}%`,
      };
    }

    const orderClause: Order = orderBy
      ? [[orderBy, order?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC']]
      : [['id', 'ASC']];

    const rows = await this.clientRepository.findAll({
      limit,
      offset,
      where,
      include: [
        {
          model: ClientOfficeEntity,
          as: 'contacts',
          attributes: [],
          include: [
            {
              model: PurchaseOrder,
              as: 'purchaseOrders',
              attributes: [],
            },
          ],
          required: false,
        },
      ],
      attributes: {
        include: [
          [
            Sequelize.fn('COUNT', Sequelize.col('contacts->purchaseOrders.id')),
            'purchaseOrderCount',
          ],
          [
            Sequelize.literal('COUNT(clients.id) OVER()'),
            'totalCount',
          ],
        ],
      },
      group: ['clients.id'],
      order: orderClause,
      subQuery: false,
      raw: true,
    });

    const totalCount = rows.length > 0 ? Number((rows[0] as any).totalCount) : 0;

    const cleanedRows = rows.map((row: any) => {
      const { totalCount, ...rest } = row;
      return rest;
    });

    return {
      currentPage: page,
      totalCount,
      data: cleanedRows,
    };
  }






}
