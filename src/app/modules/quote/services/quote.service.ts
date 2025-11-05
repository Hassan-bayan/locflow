import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { BaseService } from 'src/app/shared/classes/base-service';
import { QuoteRepository } from '../repositories/quote.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateQuoteDto } from '../dtos/create-quote.dto';
import { Sequelize } from 'sequelize-typescript';
import { UpdateQuoteDto } from '../dtos/update-quote.dto';
import { ClientService } from 'src/app/modules/client/services/client.service';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import {
  QuoteFileDirection,
  QuoteFileEntity,
} from '../entities/quote-file.entity';
import { RequestService } from '../../request/services/request.service';
import { CreateRequestDto } from '../../request/dto/create-request.dto';
import { RequestTypeEnum } from '../../request/enums';
import { ProjectService } from '../../project/services/project.service';
import { JobService } from '../../project/services/jobs.service';
import { ConvertQuoteToJobsDto } from '../dtos/convert-quote-to-jobs.dto';
import { LanguageService } from '../../setting/language/language.service';

@Injectable()
export class QuoteService extends BaseService {
  constructor(
    private readonly quoteRepository: QuoteRepository,
    private readonly sequelize: Sequelize,
    private readonly clientService: ClientService,
    private readonly requestService: RequestService,
    private readonly projectService: ProjectService,
    private readonly jobService: JobService,
    private readonly languageService: LanguageService,
    @InjectModel(QuoteFileEntity)
    private readonly quoteFileModel: typeof QuoteFileEntity,
  ) {
    super(quoteRepository);
  }

  async findAll(currentUser: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId } = currentUser;
    paginationDto.filters.push({ field: 'tenantId', value: tenantId });

    const result = await this.quoteRepository.findAllBy(paginationDto, {
      relations: [
        {
          association: 'client',
          attributes: ['id', 'name'],
        },
        {
          association: 'clientOffice',
          attributes: ['id', 'name'],
        },
        {
          association: 'createdBy',
          attributes: ['id', 'firstName', 'lastName', 'email', 'roleId'],
          include: [
            {
              association: 'role',
              attributes: ['id', 'name'],
            },
          ],
        },
        {
          association: 'account',
          attributes: ['id', 'name'],
        },
        {
          association: 'sourceLanguage',
          attributes: ['id', 'name', 'symbol'],
        },
        {
          association: 'files',
        },
      ],
    });

    if (result.data && Array.isArray(result.data)) {
      await Promise.all(
        result.data.map(async (quote: any) => {
          if (quote.targetLanguageIds && quote.targetLanguageIds.length > 0) {
            const targetLanguages = await this.languageService.findByListIds(
              currentUser,
              quote.targetLanguageIds,
              ['id', 'name', 'symbol', 'dialect'],
            );
            quote.targetLanguages = targetLanguages;
          }
        }),
      );
    }

    return result;
  }

  async create(currentUser: CurrentUserDto, createQuoteDto: CreateQuoteDto) {
    return await this.sequelize.transaction(async () => {
      const { userId, tenantId } = currentUser;

      // Validate client
      await this.clientService.findOneById(
        currentUser,
        createQuoteDto.clientId,
      );

      // Validate source language
      await this.languageService.findOneByIdWithoutTenancy(
        createQuoteDto.sourceLanguageId,
      );

      // Validate target languages
      await this.languageService.findByListIds(
        currentUser,
        createQuoteDto.targetLanguageIds,
      );

      return await this.quoteRepository.create({
        createdById: userId,
        tenantId,
        ...createQuoteDto,
      });
    });
  }

  async findOneByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const quote = await this.quoteRepository.findOneBy(
      { uuid, tenantId },
      {
        relations: [
          {
            association: 'client',
            attributes: ['id', 'name'],
          },
          {
            association: 'clientOffice',
            attributes: ['id', 'name'],
          },
          {
            association: 'createdBy',
            attributes: ['id', 'firstName', 'lastName', 'email', 'roleId'],
            include: [
              {
                association: 'role',
                attributes: ['id', 'name'],
              },
            ],
          },
          {
            association: 'account',
            attributes: ['id', 'name', 'lookupType'],
          },
          {
            association: 'sourceLanguage',
            attributes: ['id', 'name', 'symbol', 'dialect'],
          },
          {
            association: 'files',
            attributes: ['id', 'attachmentUrl', 'direction'],
          },
        ],
      },
    );

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    // Fetch target languages
    if (quote.targetLanguageIds && quote.targetLanguageIds.length > 0) {
      const targetLanguages = await this.languageService.findByListIds(
        currentUser,
        quote.targetLanguageIds,
        ['id', 'name', 'symbol', 'dialect'],
      );
      quote.targetLanguages = targetLanguages;
    }

    return quote;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateQuoteDto: UpdateQuoteDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const { tenantId } = currentUser;
      const checkIfExists = await this.quoteRepository.findOneBy(
        {
          tenantId,
          uuid,
        },
        { tracking: true },
      );

      if (!checkIfExists) {
        throw new NotFoundException('Quote not found');
      }

      if (updateQuoteDto.clientId) {
        await this.clientService.findOneById(
          currentUser,
          updateQuoteDto.clientId,
        );
      }

      Object.assign(checkIfExists, updateQuoteDto);
      return await this.quoteRepository.save(checkIfExists);
    });
  }

  async uploadFilesToQuote(
    quoteUuid: string,
    user: CurrentUserDto,
    files: Express.Multer.File[],
    baseUrl: string,
  ) {
    const { tenantId } = user;

    const quote = await this.quoteRepository.findOneBy({
      uuid: quoteUuid,
      tenantId,
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (!files || files.length === 0) {
      throw new BadRequestException('No files provided');
    }

    return await this.sequelize.transaction(async (transaction) => {
      const uploadedFiles = files.map((file) => ({
        quoteId: quote.id,
        attachmentUrl: `${baseUrl}/uploads/${file.filename}`,
        direction: QuoteFileDirection.IN,
      }));

      await this.quoteFileModel.bulkCreate(uploadedFiles, { transaction });

      return this.findOneByUuid(user, quote.uuid);
    });
  }

  async getQuoteFile(
    quoteUuid: string,
    fileId: number,
  ): Promise<QuoteFileEntity> {
    const quote = await this.quoteRepository.findOneBy({
      uuid: quoteUuid,
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    const file = await this.quoteFileModel.findOne({
      where: {
        id: fileId,
        quoteId: quote.id,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    return file;
  }

  async deleteQuoteFile(
    quoteUuid: string,
    fileId: number,
    user: CurrentUserDto,
  ): Promise<void> {
    const quote = await this.quoteRepository.findOneBy({
      uuid: quoteUuid,
      tenantId: user.tenantId,
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    const file = await this.quoteFileModel.findOne({
      where: {
        id: fileId,
        quoteId: quote.id,
      },
    });

    if (!file) {
      throw new NotFoundException('File not found');
    }

    await file.destroy();
  }

  async getQuoteFiles(
    quoteUuid: string,
    user: CurrentUserDto,
  ): Promise<QuoteFileEntity[]> {
    const quote = await this.quoteRepository.findOneBy({
      uuid: quoteUuid,
      tenantId: user.tenantId,
    });

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    return await this.quoteFileModel.findAll({
      where: {
        quoteId: quote.id,
      },
      order: [['createdAt', 'DESC']],
    });
  }

  async convertQuoteToRequest(quoteUuid: string, user: CurrentUserDto) {
    const quote = await this.findOneByUuid(user, quoteUuid);

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.status === 'CONVERTED') {
      throw new BadRequestException('Quote has already been converted');
    }

    return await this.sequelize.transaction(async () => {
      const createRequestDto: CreateRequestDto = {
        title: quote.name,
        description: quote.instructions,
        requestType: RequestTypeEnum.QUOTE_REQUEST,
        requestPurpose: quote.instructions || 'quote request',
        priority: 'medium',
        deadlineDate: quote.endDate.toISOString(),
        expectedTaT: quote.startDate
          ? quote.startDate.toISOString()
          : undefined,
        clientInfo: {
          clientId: quote.clientId,
          clientName: quote.client?.name || '',
          clientService: quote.clientService || '',
        },
        people: quote.createdById ? [quote.createdById.toString()] : [],
      };

      const request = await this.requestService.create(user, createRequestDto);

      await this.update(user, quoteUuid, { status: 'CONVERTED' });

      return {
        message: 'Quote successfully converted to request',
        request: request,
        quoteUuid: quote.uuid,
      };
    });
  }
  async cancelQuote(
    quoteUuid: string,
    user: CurrentUserDto,
    body: { reason: string },
  ) {
    const quote = await this.findOneByUuid(user, quoteUuid);

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.status === 'CANCELLED') {
      throw new BadRequestException('Quote has already been cancelled');
    }

    await this.update(user, quoteUuid, {
      status: 'CANCELLED',
      cancelReason: body.reason,
    });

    return {
      message: 'Quote successfully cancelled',
      quoteUuid: quote.uuid,
      reason: body.reason,
    };
  }

  async convertQuoteToJobs(
    quoteUuid: string,
    user: CurrentUserDto,
    convertDto: ConvertQuoteToJobsDto,
  ) {
    const quote = await this.findOneByUuid(user, quoteUuid);

    if (!quote) {
      throw new NotFoundException('Quote not found');
    }

    if (quote.status === 'CONVERTED') {
      throw new BadRequestException('Quote has already been converted');
    }

    return await this.sequelize.transaction(async () => {
      // Validate that the quote's client exists
      await this.clientService.findOneById(user, quote.clientId);

      let project;

      if (convertDto.projectUuid) {
        project = await this.projectService.findProjectByUuid(
          user,
          convertDto.projectUuid,
        );

        if (!project) {
          throw new NotFoundException('Project not found');
        }

        if (
          quote.clientOfficeId &&
          project.clientOfficeId !== quote.clientOfficeId
        ) {
          throw new BadRequestException(
            'Project does not belong to the same client office as the quote',
          );
        }
      } else {
        if (!convertDto.startDate || !convertDto.endDate) {
          throw new BadRequestException(
            'Start date and end date are required when creating a new project',
          );
        }

        if (!quote.clientOfficeId) {
          throw new BadRequestException(
            'Quote must have a client office to create a project',
          );
        }
        const timestamp = new Date().getTime();
        const projectName = `${quote.name} - ${timestamp}`;

        project = await this.projectService.createProject(user, {
          name: projectName,
          clientOfficeId: quote.clientOfficeId,
          startDate: convertDto.startDate,
          deadline: convertDto.endDate,
          status: 'In Progress',
        } as any);
      }

      const jobUsers =
        project.users?.map((projectUser: any) => ({
          userId: parseInt(projectUser.id),
          role: projectUser.role || undefined,
        })) || [];

      const createdJobs = [];
      for (const jobDto of convertDto.jobs) {
        const jobData = {
          name: jobDto.name,
          projectId: project.id,
          sourceLanguageId: jobDto.sourceLanguageId,
          targetLanguageIds: [jobDto.targetLanguageId],
          startDate: jobDto.startDate,
          endDate: jobDto.endDate,
          workQuantity: quote.workQuantity,
          calculationUnitId: quote.calculationUnitId,
          jobInstructions: quote.instructions,
          users: jobUsers,
        };

        const jobs = await this.jobService.createJob(user, jobData as any);
        createdJobs.push(...jobs);
      }

      await this.update(user, quoteUuid, { status: 'CONVERTED' });

      return {
        message: 'Quote successfully converted to jobs',
        quote: quote.uuid,
        project: project,
        jobs: createdJobs,
      };
    });
  }
}
