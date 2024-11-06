import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePriceListDto } from '../dto/create-price-list.dto';
import { UpdatePriceListDto } from '../dto/update-price-list.dto';
import { PriceListRepository } from '../repositories/price-list.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CurrencyService } from 'src/app/modules/setting/currency/currency.service';
import { BaseService } from 'src/app/shared/classes/base-service';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { PriceListTypeEnum } from '../enums/price-list-type.enum';
import { ClientOfficeService } from 'src/app/modules/client/services/client-office.service';
import { FindPriceListByDto } from '../dto/find-price-list-by.dto';

@Injectable()
export class PriceListService extends BaseService {
  constructor(
    private readonly priceListRepository: PriceListRepository,
    private readonly currencyService: CurrencyService,
    private readonly clientOfficeService: ClientOfficeService,
  ) {
    super(priceListRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    priceListDto: UpdatePriceListDto,
  ) {
    const { tenantId } = currentUser;
    if (priceListDto.name && priceListDto.priceListableType) {
      const checkPrice = await this.priceListRepository.findOneBy({
        tenantId,
        name: priceListDto.name,
        priceListableId: priceListDto.priceListableId,
        priceListableType: priceListDto.priceListableType,
      });

      if (checkPrice) {
        throw new BadRequestException('Name must be unique');
      }
    }

    if (priceListDto.currencyId && priceListDto.priceListableType) {
      const checkPrice = await this.priceListRepository.findOneBy({
        tenantId,
        currencyId: priceListDto.currencyId,
        priceListableId: priceListDto.priceListableId,
        priceListableType: priceListDto.priceListableType,
      });

      if (checkPrice) {
        throw new BadRequestException('Currency must be unique');
      }
    }

    if (priceListDto.currencyId) {
      await this.currencyService.findOneById(
        currentUser,
        priceListDto.currencyId,
      );
    }

    if (
      priceListDto.priceListableType &&
      priceListDto.priceListableType === PriceListTypeEnum.CLIENT
    ) {
      await this.clientOfficeService.findOneById(
        currentUser,
        priceListDto.priceListableId,
      );
    }
  }

  async create(
    currentUser: CurrentUserDto,
    createPriceListDto: CreatePriceListDto,
  ) {
    const { tenantId, userId } = currentUser;

    await this.validate(currentUser, createPriceListDto);
    return await this.priceListRepository.create({
      tenantId,
      createdById: userId,
      ...createPriceListDto,
    });
  }

  async findAll(currentUser: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId } = currentUser;
    paginationDto.filters.push({ field: 'tenantId', value: tenantId });

    return await this.priceListRepository.findAllBy(paginationDto, {
      relations: [
        {
          association: 'currency',
          attributes: ['id', 'uuid', 'name', 'symbol'],
        },
      ],
    });
  }

  async findPriceListBy(
    currentUser: CurrentUserDto,
    findPriceListByDto: FindPriceListByDto,
  ) {
    const { tenantId } = currentUser;
    const { priceListableType, priceListableId } = findPriceListByDto;

    const data = await this.priceListRepository.findPriceListBy(
      { tenantId, priceListableId, priceListableType },
      findPriceListByDto,
    );
    if (!data) {
      return await this.priceListRepository.findPriceListBy(
        {
          tenantId,
          priceListableId: tenantId,
          priceListableType: PriceListTypeEnum.COMPANY,
        },
        findPriceListByDto,
      );
    }
    return data;
  }

  async findOne(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const priceList = await this.priceListRepository.findOneBy(
      {
        uuid,
        tenantId,
      },
      {
        relations: [
          {
            association: 'currency',
            attributes: ['id', 'uuid', 'name', 'symbol'],
          },
        ],
      },
    );
    if (!priceList) {
      throw new NotFoundException('Price list not found');
    }
    return priceList;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updatePriceListDto: UpdatePriceListDto,
  ) {
    const { tenantId } = currentUser;
    const priceList = await this.priceListRepository.findOneBy(
      { uuid, tenantId },
      { tracking: true },
    );

    if (!priceList) {
      throw new NotFoundException('Price List not found');
    }
    await this.validate(currentUser, updatePriceListDto);
    Object.assign(priceList, updatePriceListDto);
    return await this.priceListRepository.save(priceList);
  }
}
