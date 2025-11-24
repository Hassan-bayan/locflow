import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobRepository } from '../repositories/job.repository';
import { CreateJobDto } from '../dto/create-job.dto';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { LanguageService } from '../../setting/language/language.service';
import { Sequelize } from 'sequelize-typescript';
import { ProjectService } from './project.service';
import { ServiceService } from '../../setting/service/service.service';
import { UpdateJobDto } from '../dto/update-job.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { CreateProjectToolDto } from '../dto/create-project-tool.dto';
import { PurchaseOrderJobEntity } from '../../finance/purchase-order/entities/purchase-order-job.entity';
import { PurchaseOrder } from '../../finance/purchase-order/entities/purchase-order.entity';
import { JobStatus } from '../enums/job-status.enum';
import { JobEntity } from '../entities/job.entity';
import { Transaction } from 'sequelize';
import { JobUserEntity } from '../../user/entities/job-users-entity';
import { TaskUserEntity } from '../../user/entities/task-users-entity';
import { TaskEntity } from '../entities/task.entity';
import { UpdateJobUsersDto } from '../dto/update-job-users.dto';
import { JobLookupEntity } from '../entities/job-lookup.entity';
import { PurchaseOrderService } from '../../finance/purchase-order/purchase-order.service';
import { CurrencyEntity } from '../../setting/currency/entities/currency.entity';
import { validatePurchaseOrderTotalPriceWithVendorCost } from '../../finance/purchase-order/validations/po-price-with-vendor-cost';
import { validateJobPriceWithJobVendorCost } from '../../finance/purchase-order/validations/job-price-with-vendor-cost';
import { validateAndUpdateJobPOStatus } from '../../finance/purchase-order/validations/update-job-po-status';
import { VendorEntity } from '../../vendor/entities/vendor.entity';
import { PriceListEntity } from '../../finance/price-list/entities/price-list.entity';
import { UserJobsFilterDto } from '../dto/user-jobs-filter.dto';
import { UserProjectsStatsDto } from '../dto/user-projects-status.dto';

@Injectable()
export class JobService extends BaseService {
  constructor(
    private readonly jobRepository: JobRepository,
    private readonly projectService: ProjectService,
    private readonly calcUnitService: CalculationUnitService,
    private readonly langService: LanguageService,
    private readonly serviceService: ServiceService,
    private readonly poService: PurchaseOrderService,
    private readonly sequelize: Sequelize,
  ) {
    super(jobRepository);
  }

  private async validateJob(currentUser: CurrentUserDto, jobDto: UpdateJobDto) {
    if (jobDto.calculationUnitId) {
      await this.calcUnitService.findOneById(
        currentUser,
        jobDto.calculationUnitId,
      );
    }
    if (jobDto.sourceLanguageId) {
      await this.langService.findOneByIdWithoutTenancy(jobDto.sourceLanguageId);
    }
    if (jobDto.targetLanguageId) {
      await this.langService.findOneByIdWithoutTenancy(jobDto.targetLanguageId);
    }

    if (jobDto.targetLanguageIds) {
      await this.langService.findByListIds(
        currentUser,
        jobDto.targetLanguageIds,
      );
    }
    if (jobDto.serviceId) {
      await this.serviceService.findOneById(currentUser, jobDto.serviceId);
    }
  }

  private async validateJobTool(
    currentUser: CurrentUserDto,
    createProjectToolDto: CreateProjectToolDto,
  ) {
    const sourceLang = await this.langService.findByName(
      { tenantId: 1 },
      createProjectToolDto.sourceLang,
    );

    const targetLang = await this.langService.findByName(
      { tenantId: 1 },
      createProjectToolDto.targetLang,
    );
    const calculationUnit = await this.calcUnitService.findOneByName(
      { tenantId: 1 },
      createProjectToolDto.calculationUnit,
    );
    const service = await this.serviceService.findByName(
      { tenantId: 1 },
      createProjectToolDto.service,
    );
    return {
      sourceLanguageId: sourceLang.id,
      targetLanguageId: targetLang.id,
      serviceId: service.id,
      calculationUnitId: calculationUnit.id,
    };
  }

  async createJob(currentUser: CurrentUserDto, createJobDto: CreateJobDto) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId, userId } = currentUser;

      // Validate job
      await this.validateJob(currentUser, createJobDto);

      const checkProject = await this.projectService.findOneById(
        currentUser,
        createJobDto.projectId,
      );

      if (checkProject.startDate > createJobDto.startDate) {
        throw new BadRequestException(
          'Job startDate must be on or after the project startDate',
        );
      }

      if (checkProject.deadline < createJobDto.endDate) {
        throw new BadRequestException(
          'Job endDate must be on or before the project deadline',
        );
      }

      const checkJob = await this.jobRepository.findOneBy({
        tenantId,
        projectId: createJobDto.projectId,
        name: createJobDto.name,
      });

      if (checkJob) {
        throw new BadRequestException('Job already exists');
      }

      const jobs = createJobDto.targetLanguageIds.map((targetLangId) => ({
        ...createJobDto,
        targetLanguageId: targetLangId,
        tenantId,
        createdById: userId,
      }));

      const createdJobs = await this.jobRepository.bulkCreate(jobs, {
        transaction,
      });

      const usersFromPayload = createJobDto.users || [];
      const jobUserRecords: any[] = [];

      if (usersFromPayload.length > 0) {
        createdJobs.forEach((job: any) => {
          usersFromPayload.forEach((u: any) => {
            jobUserRecords.push({
              jobId: job.id,
              userId: u.userId,
              role: u.role,
            });
          });
        });

        if (jobUserRecords.length > 0) {
          await JobUserEntity.bulkCreate(jobUserRecords, {
            transaction,
            ignoreDuplicates: true,
          });
        }
      }

      // Link lookups to jobs (many-to-many)
      const lookupIdsFromPayload = createJobDto.lookupIds || [];
      if (lookupIdsFromPayload.length > 0) {
        const jobLookupRecords: any[] = [];

        createdJobs.forEach((job: any) => {
          lookupIdsFromPayload.forEach((lookupId: number) => {
            jobLookupRecords.push({
              jobId: job.id,
              lookupId,
            });
          });
        });

        if (jobLookupRecords.length > 0) {
          await this.sequelize.getRepository(JobLookupEntity).bulkCreate(jobLookupRecords, {
            transaction,
            ignoreDuplicates: true,
          });
        }
      }

      return createdJobs;
    });
  }


  async createJobFromTool(
    currentUser: CurrentUserDto,
    createProjectToolDto: CreateProjectToolDto,
  ) {
    return this.sequelize.transaction(async () => {
      const {
        serviceId,
        sourceLanguageId,
        targetLanguageId,
        calculationUnitId,
      } = await this.validateJobTool(currentUser, createProjectToolDto);
      const project =
        await this.projectService.createProjectFromTools(createProjectToolDto);
      return await this.jobRepository.create({
        name: `${createProjectToolDto.projectName} ${createProjectToolDto.sourceLang} - ${createProjectToolDto.targetLang}`,
        serviceId,
        tenantId: 1,
        sourceLanguageId,
        targetLanguageId,
        calculationUnitId,
        jobInstructions: createProjectToolDto.instructions,
        projectId: project.id,
        workQuantity: createProjectToolDto.wordCount,
      });
    });
  }

  private async handlePurchaseOrderLink(
    checkJob: JobEntity,
    updateJobDto: UpdateJobDto,
    transaction: Transaction,
  ) {
    if (!updateJobDto.purchaseOrderId) return;

    const po = await PurchaseOrder.findOne({
      where: { id: updateJobDto.purchaseOrderId, tenantId: checkJob.tenantId },
    });

    if (!po) {
      throw new BadRequestException('Tenancy mismatch');
    }

    // ✅ Correct usage with options object
    await validateJobPriceWithJobVendorCost(checkJob, { updateJobDto });

    await validatePurchaseOrderTotalPriceWithVendorCost(
      checkJob.tenantId,
      checkJob.id,
      po.totalPrice,
      po.currencyId,
      transaction,
    );

    const exists = await PurchaseOrderJobEntity.findOne({
      where: {
        purchaseOrderId: updateJobDto.purchaseOrderId,
        jobId: checkJob.id,
      },
      transaction,
    });

    if (!exists) {
      await PurchaseOrderJobEntity.create(
        {
          purchaseOrderId: updateJobDto.purchaseOrderId,
          jobId: checkJob.id,
          jobPrice: updateJobDto.jobPrice,
        },
        { transaction },
      );
    }

    await JobEntity.update(
      { status: JobStatus.Completed },
      { where: { id: checkJob.id }, transaction },
    );
  }


  private handleStatusTransition(checkJob: JobEntity, newStatus: JobStatus) {
    if (!newStatus) return;

    if (checkJob.status === JobStatus.Completed && newStatus === JobStatus.Invoiced) {
      checkJob.status = JobStatus.Invoiced;
    } else if (newStatus !== checkJob.status) {
      throw new BadRequestException(
        `Invalid status transition from ${checkJob.status} to ${newStatus}`,
      );
    }
  }

  async updateJob(
    currentUser: CurrentUserDto,
    uuid: string,
    updateJobDto: UpdateJobDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId, userId } = currentUser;

      const checkJob = await JobEntity.findOne({
        where: { uuid, tenantId },
        include: [{
          model: TaskEntity, as: 'tasks',
          include: [
            {
              model: VendorEntity,
              include: [
                {
                  model: PriceListEntity,
                  as: 'priceList',
                  where: { active: true },
                  include: [
                    { model: CurrencyEntity, as: 'currency' }
                  ]
                }
              ]
            }
          ]
        }],
        transaction,
      });

      if (!checkJob) {
        throw new NotFoundException('Job not found');
      }

      await this.validateJob(currentUser, updateJobDto);

      if (updateJobDto.purchaseOrderId) {
        await this.handlePurchaseOrderLink(checkJob, updateJobDto, transaction);
      }

      if (updateJobDto.status) {
        await this.handleStatusTransition(checkJob, updateJobDto.status);
      }


      const { status, lookupIds, ...otherFields } = updateJobDto;
      Object.assign(checkJob, otherFields, { updatedById: userId });
      await checkJob.save({ transaction });

      await validateAndUpdateJobPOStatus(checkJob.id, transaction);

      if (lookupIds && Array.isArray(lookupIds)) {
        await JobLookupEntity.destroy({
          where: { jobId: checkJob.id },
          transaction,
        });

        const jobLookupRecords = lookupIds.map((lookupId) => ({
          jobId: checkJob.id,
          lookupId,
        }));

        if (jobLookupRecords.length > 0) {
          await this.sequelize.getRepository(JobLookupEntity).bulkCreate(jobLookupRecords, {
            transaction,
            ignoreDuplicates: true,
          });
        }
      }

      return checkJob.get({ plain: true });
    });
  }


  async findJobDetails(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const job = await this.jobRepository.findJobDetails({
      uuid,
      tenantId,
    });

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }

  async listJobTasks(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const job = await this.jobRepository.findOneBy(
      {
        uuid,
        tenantId,
      },
      {
        relations: [
          {
            association: 'tasks',
            include: [
              { association: 'vendor', attributes: ['id', 'uuid', 'name'] },
              {
                association: 'calculationUnit',
                attributes: ['id', 'uuid', 'name'],
              },
              {
                association: 'status',
                attributes: ['name']
              }
            ],
          },
        ],
      },
    );

    if (!job) {
      throw new NotFoundException('Job not found');
    }

    return job;
  }

  async updateJobUsers(
    currentUser: CurrentUserDto,
    uuid: string,
    body: UpdateJobUsersDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId } = currentUser;

      const job = await this.jobRepository.findOneBy(
        { uuid, tenantId },
        { tracking: true },
      );

      if (!job) {
        throw new NotFoundException('Job not found');
      }

      const existing = await JobUserEntity.findAll({
        where: { jobId: job.id },
        transaction,
      });

      const existingIds = existing.map((r) => r.userId);
      const newUsers = Array.isArray(body.users) ? body.users : [];
      const newIds = newUsers.map((u) => u.userId);

      const toAdd = newUsers.filter((u) => !existingIds.includes(u.userId));
      const toRemove = existingIds.filter((id) => !newIds.includes(id));

      if (toRemove.length > 0) {
        await JobUserEntity.destroy({
          where: { jobId: job.id, userId: toRemove },
          transaction,
        });
      }

      if (toAdd.length > 0) {
        const records = toAdd.map((u) => ({
          jobId: job.id,
          userId: u.userId,
          role: u.role,
        }));
        await JobUserEntity.bulkCreate(records, {
          transaction,
          ignoreDuplicates: true,
        });
      }

      // propagate to tasks under this job when requested
      if (body.propagate) {
        const tasks = await TaskEntity.findAll({
          where: { jobId: job.id },
          attributes: ['id'],
        });
        const taskIds = tasks.map((t: any) => t.id);
        if (taskIds.length > 0) {
          await TaskUserEntity.destroy({
            where: { taskId: taskIds, userId: toRemove },
            transaction,
          });

          const taskUserRecords: any[] = [];
          taskIds.forEach((taskId) => {
            toAdd.forEach((u) =>
              taskUserRecords.push({ taskId, userId: u.userId, role: u.role }),
            );
          });

          if (taskUserRecords.length > 0) {
            await TaskUserEntity.bulkCreate(taskUserRecords, {
              transaction,
              ignoreDuplicates: true,
            });
          }
        }
      }

      return this.jobRepository.findJobDetails({ uuid, tenantId });
    });
  }

  async getUserJobs(currentUser: CurrentUserDto, filterDto: UserJobsFilterDto) {
    const { tenantId } = currentUser;
    const { userId, ...paginationDto } = filterDto;

    // Add tenantId filter if it exists
    if (tenantId) {
      paginationDto.filters = [
        ...(paginationDto.filters || []),
        { field: 'tenantId', value: tenantId, operator: 'equals' },
      ];
    }

    const { data, totalCount, totalPage } =
      await this.jobRepository.getUserJobs(userId, paginationDto);

    const transformedData = data.map((job: any) => ({
      jobId: job.id,
      jobUuid: job.uuid,
      jobName: job.name,
      projectName: job.project?.name || null,
      endDate: job.endDate,
      tasks: (job.tasks || []).map((task: any) => ({
        taskName: task.name,
        status: task.status?.name || null,
      })),
    }));

    return {
      data: transformedData,
      totalCount,
      totalPages: totalPage,
      currentPage: paginationDto.page,
    };
  }

}
