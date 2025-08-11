import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { QuotationRepository } from '../repositories/quotation.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateQuotationDto } from '../dtos/create-quotation.dto';
import { Sequelize } from 'sequelize-typescript';
import { UpdateQuotationDto } from '../dtos/update-quotation.dto';
import { CalculationUnitService } from 'src/app/modules/setting/calculation-unit/calculation-unit.service';
import { LanguageService } from 'src/app/modules/setting/language/language.service';
import { ServiceService } from 'src/app/modules/setting/service/service.service';
import { ClientService } from 'src/app/modules/client/services/client.service';
import { UserService } from 'src/app/modules/user/services/user.service';
import { LookupTypeEnum } from 'src/app/modules/setting/lookup/enums/lookup.enum';
import { LookupService } from 'src/app/modules/setting/lookup/lookup.service';
import { ProjectService } from 'src/app/modules/project/services/project.service';
import { JobService } from 'src/app/modules/project/services/jobs.service';
import { BaseEntity } from 'src/app/shared/classes/base-entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Injectable()
export class QuotationService extends BaseService {
  constructor(
    private readonly quotationRepository: QuotationRepository,
    private readonly calcUnitService: CalculationUnitService,
    private readonly langService: LanguageService,
    private readonly serviceService: ServiceService,
    private readonly userService: UserService,
    private readonly clientService: ClientService,
    private readonly sequelize: Sequelize,
    private readonly lookupService: LookupService,
    private readonly projectService: ProjectService,
    private readonly jobService: JobService,
  ) {
    super(quotationRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    quotationDto: UpdateQuotationDto,
  ) {
    if (quotationDto.calculationUnitId) {
      await this.calcUnitService.findOneById(
        currentUser,
        quotationDto.calculationUnitId,
      );
    }
    if (quotationDto.sourceLanguageId) {
      await this.langService.findOneById(
        currentUser,
        quotationDto.sourceLanguageId,
      );
    }

    if (quotationDto.primaryPMId) {
      await this.userService.findOneById(currentUser, quotationDto.primaryPMId);
    }

    if (quotationDto.clientId) {
      await this.clientService.findOneById(currentUser, quotationDto.clientId);
    }

    if (quotationDto.targetLanguageId) {
      await this.langService.findOneById(
        currentUser,
        quotationDto.targetLanguageId,
      );
    }
    if (quotationDto.serviceId) {
      await this.serviceService.findOneById(
        currentUser,
        quotationDto.serviceId,
      );
    }
    if (quotationDto.specializationId) {
      await this.lookupService.findLookupBy(
        currentUser,
        quotationDto.specializationId,
        LookupTypeEnum.SPECIALIZATION,
      );
    }
  }

  async findAll(
    currentUser: CurrentUserDto,
    paginationDto: PaginationDto,
  ): Promise<{ data: BaseEntity[]; totalCount: number; totalPage: number }> {
    const { tenantId } = currentUser;
    paginationDto.filters.push({ field: 'tenantId', value: tenantId });
    const quotation = await this.quotationRepository.findAllBy(paginationDto, {
      relations: [
        { association: 'client', attributes: ['id', 'name'] },
        {
          association: 'primaryPM',
          attributes: ['id', 'firstName', 'lastName', 'email'],
        },
        {
          association: 'service',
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
      ],
    });

    return quotation;
  }

  async create(
    currentUser: CurrentUserDto,
    createQuotationDto: CreateQuotationDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const { tenantId, userId } = currentUser;
      await this.validate(currentUser, createQuotationDto);
      return await this.quotationRepository.create({
        createdById: userId,
        tenantId,
        ...createQuotationDto,
      });
    });
  }

  async findOneByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const quote = await this.quotationRepository.findQuoteDetails({
      uuid,
      tenantId,
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    return quote;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateQuotationDto: UpdateQuotationDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const { tenantId } = currentUser;
      const checkIfExsists = await this.quotationRepository.findOneBy(
        {
          tenantId,
          uuid,
        },
        { tracking: true },
      );

      if (!checkIfExsists) {
        throw new NotFoundException('Quotation not found');
      }

      await this.validate(currentUser, updateQuotationDto);
      Object.assign(checkIfExsists, updateQuotationDto);
      return await this.quotationRepository.save(checkIfExsists);
    });
  }

  async createProject(currentUser: CurrentUserDto, uuid: string) {
    return await this.sequelize.transaction(async () => {
      const { tenantId } = currentUser;
      const checkQuot = await this.quotationRepository.findOneBy(
        {
          tenantId,
          uuid,
        },
        { tracking: true },
      );
      if (!checkQuot) {
        throw new NotFoundException('Quotation not found');
      }

      const createProject = await this.projectService.createProject(
        currentUser,
        {
          name: checkQuot.name,
          clientOfficeId: checkQuot.clientId,
          deadline: checkQuot.endDate,
          primaryPMId: checkQuot.primaryPMId,
          startDate: checkQuot.startDate,
          specializationId: checkQuot.specializationId,
        },
      );

      await this.jobService.createJob(currentUser, {
        calculationUnitId: checkQuot.calculationUnitId,
        startDate: checkQuot.startDate,
        endDate: checkQuot.endDate,
        name: checkQuot.name,
        projectId: createProject.id,
        serviceId: checkQuot.serviceId,
        sourceLanguageId: checkQuot.sourceLanguageId,
        targetLanguageIds: checkQuot.targetLanguageIds,
        workQuantity: checkQuot.workQuantity,
        jobInstructions: checkQuot.jobInstructions,
      });
      Object.assign(checkQuot, { projectId: createProject.id });
      return await this.quotationRepository.save(checkQuot);
    });
  }
}
