import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { PriceRateRepository } from '../repositories/price-rate.repository';
import { LanguageService } from 'src/app/modules/setting/language/language.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { LookupService } from 'src/app/modules/setting/lookup/lookup.service';
import { ServiceService } from 'src/app/modules/setting/service/service.service';
import { CreatePriceRateDto } from '../dto/create-price-rate.dto';
import { CalculationUnitService } from 'src/app/modules/setting/calculation-unit/calculation-unit.service';
import { UpdatePriceRateDto } from '../dto/update-price-rate.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { PriceListService } from './price-list.service';

@Injectable()
export class PriceRateService extends BaseService {
  constructor(
    private readonly priceRateRepository: PriceRateRepository,
    private readonly languageService: LanguageService,
    private readonly priceListService: PriceListService,
    private readonly lookupService: LookupService,
    private readonly serviceService: ServiceService,
    private readonly calcUnitService: CalculationUnitService,
  ) {
    super(priceRateRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    priceRateDto: UpdatePriceRateDto,
  ) {
    await this.priceListService.findOneById(
      currentUser,
      priceRateDto.priceListId,
    );
    if (priceRateDto.serviceId) {
      await this.serviceService.findOneById(
        currentUser,
        priceRateDto.serviceId,
      );
    }

    if (priceRateDto.accountId) {
      await this.lookupService.findOneById(currentUser, priceRateDto.accountId);
    }

    if (priceRateDto.specializationId) {
      await this.lookupService.findOneById(
        currentUser,
        priceRateDto.specializationId,
      );
    }

    if (priceRateDto.sourceLanguageId) {
      await this.languageService.findOneById(
        currentUser,
        priceRateDto.sourceLanguageId,
      );
    }
    if (priceRateDto.targetLanguageId) {
      await this.languageService.findOneById(
        currentUser,
        priceRateDto.targetLanguageId,
      );
    }

    if (priceRateDto.workUnitId) {
      await this.calcUnitService.findOneById(
        currentUser,
        priceRateDto.workUnitId,
      );
    }
  }

  async listPriceRate(
    currentUser: CurrentUserDto,
    priceListId: number,
    paginationDto: PaginationDto,
  ) {
    await this.priceListService.findOneById(currentUser, priceListId);
    paginationDto.filters.push({ field: 'priceListId', value: priceListId });
    return await this.priceRateRepository.findAllBy(paginationDto, {
      relations: [
        { association: 'workUnit', attributes: ['id', 'name'] },
        { association: 'sourceLanguage', attributes: ['id', 'name'] },
        { association: 'targetLanguage', attributes: ['id', 'name'] },
        { association: 'service', attributes: ['id', 'name'] },
        { association: 'specialization', attributes: ['id', 'name'] },
        { association: 'accounts', attributes: ['id', 'name'] },
      ],
    });
  }

  async create(
    currentUser: CurrentUserDto,
    createPriceRateDto: CreatePriceRateDto,
  ) {
    const { tenantId, userId } = currentUser;

    await this.validate(currentUser, createPriceRateDto);

    return await this.priceRateRepository.create(createPriceRateDto);
  }

  async findOne(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const priceRate = await this.priceRateRepository.priceRateDetails({
      uuid,
      // tenantId,
    });
    if (!priceRate) {
      throw new NotFoundException();
    }
    return priceRate;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updatePriceRateDto: UpdatePriceRateDto,
  ) {
    const priceRate = await this.priceRateRepository.findOneBy(
      { uuid },
      { tracking: true },
    );

    if (!priceRate) {
      throw new NotFoundException('Price Rate not found');
    }

    await this.validate(currentUser, updatePriceRateDto);
    Object.assign(priceRate, updatePriceRateDto);
    return await this.priceRateRepository.save(priceRate);
  }

  async delete(user: CurrentUserDto, uuid: string): Promise<void> {
    const result = await this.priceRateRepository.delete({
      uuid,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }
}
