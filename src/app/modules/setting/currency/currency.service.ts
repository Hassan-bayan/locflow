import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { Filter } from '../../../../app/shared/dtos/pagination.dto';
import { CurrencyRepository } from './repositories/currency.repository';
import { CreateCurrencyExchangeHistoryDto } from './dto/create-currency-exchange-history.dto';
import { CurrencyExchangeHistoryRepository } from './repositories/currency-exchange-history.repository';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';

@Injectable()
export class CurrencyService extends BaseService {
  constructor(
    private readonly currencyRepository: CurrencyRepository,
    private readonly currencyExchangeHistoryRepository: CurrencyExchangeHistoryRepository,
  ) {
    super(currencyRepository);
  }

  async findOneBy(filter: Filter) {
    const { field, value } = filter;
    const data = await this.currencyRepository.findOneBy({ [field]: value });
    if (!data) {
      throw new NotFoundException('Currency not found');
    }

    return data;
  }

  async create(
    currentUser: CurrentUserDto,
    createCurrencyDto: CreateCurrencyDto,
  ) {
    const { tenantId } = currentUser;
    const checkIfExsits = await this.currencyRepository.findOneBy({
      name: createCurrencyDto.name,
      tenantId,
    });

    if (checkIfExsits) {
      throw new BadRequestException(`Name already exists.`);
    }
    return await this.currencyRepository.create({
      ...createCurrencyDto,
      // tenantId,
    });
  }

  async update(
    currentUser: CurrentUserDto,
    id: number,
    updateCurrencyDto: UpdateCurrencyDto,
  ) {
    const { tenantId } = currentUser;
    const data = await this.currencyRepository.findOneBy(
      { id, tenantId },
      { tracking: true },
    );
    if (!data) {
      throw new NotFoundException();
    }
    Object.assign(data, updateCurrencyDto);
    return await this.currencyRepository.save(data);
  }

  async createExchangeHistory(
    currentUser: CurrentUserDto,
    currencyId: number,
    createExchangeHistoryDto: CreateCurrencyExchangeHistoryDto,
  ) {
    const { tenantId } = currentUser;

    const checkIfExsits = await this.currencyRepository.findOneBy({
      id: currencyId,
      tenantId,
    });

    if (!checkIfExsits) {
      throw new NotFoundException();
    }
    return await this.currencyExchangeHistoryRepository.create({
      ...createExchangeHistoryDto,
      currencyId,
    });
  }

  async updateExchangeHistory(
    currentUser: CurrentUserDto,
    currencyId: number,
    id: number,
    createExchangeHistoryDto: CreateCurrencyExchangeHistoryDto,
  ) {
    const { tenantId } = currentUser;

    const checkIfExsits = await this.currencyRepository.findOneBy({
      id: currencyId,
      tenantId,
    });
    if (!checkIfExsits) {
      throw new NotFoundException();
    }

    const currencyExchangeHistory =
      await this.currencyExchangeHistoryRepository.findOneBy(
        { id },
        { tracking: true },
      );

    if (
      !currencyExchangeHistory ||
      currencyExchangeHistory.currencyId !== currencyId
    ) {
      throw new NotFoundException('Exhcange history not found');
    }

    Object.assign(currencyExchangeHistory, createExchangeHistoryDto);
    return await this.currencyExchangeHistoryRepository.save(
      currencyExchangeHistory,
    );
  }

  async deleteExchangeHistory(
    currentUser: CurrentUserDto,
    currencyId: number,
    id: number,
  ) {
    const { tenantId } = currentUser;
    const checkIfExsits = await this.currencyRepository.findOneBy({
      id: currencyId,
      tenantId,
    });

    if (!checkIfExsits) {
      throw new NotFoundException();
    }

    const result = await this.currencyExchangeHistoryRepository.delete({
      id,
      currencyId: checkIfExsits.id,
    });

    if (!result) {
      throw new NotFoundException('Exhcange history not found');
    }
  }
}
