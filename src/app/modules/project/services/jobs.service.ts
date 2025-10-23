import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { JobRepository } from '../repositories/job.repository';
import { CreateJobDto } from '../dto/create-job.dto';
import { CalculationUnitService } from '../../setting/calculation-unit/calculation-unit.service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { LanguageService } from '../../setting/language/language.service';
import { Sequelize } from 'sequelize-typescript';
import { ProjectService } from './project.service';
import { ServiceService } from '../../setting/service/service.service';
import { UpdateJobDto } from '../dto/update-job.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { CreateProjectToolDto } from '../dto/create-project-tool.dto';
import { PurchaseOrderJobEntity } from '../../finance/purchase-order/entities/purchase-order-job.entity';
import { PurchaseOrder } from '../../finance/purchase-order/entities/purchase-order.entity';
import { JobStatus } from '../enums/job-status.enum';
import { JobEntity } from '../entities/job.entity';
import { Transaction } from 'sequelize';
import { ProjectUserEntity } from '../../user/entities/project-users.entity';
import { JobUserEntity } from '../../user/entities/job-users-entity';

@Injectable()
export class JobService extends BaseService {
  constructor(
    private readonly jobRepository: JobRepository,
    private readonly projectService: ProjectService,
    private readonly calcUnitService: CalculationUnitService,
    private readonly langService: LanguageService,
    private readonly serviceService: ServiceService,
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
      //   validate job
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
        throw new BadRequestException('Job already exsists');
      }

      const jobs = [];
      createJobDto.targetLanguageIds.forEach((opt) => {
        jobs.push({
          ...createJobDto,
          targetLanguageId: opt,
          tenantId,
          createdById: userId,
        });
      });

      const createdJobs = await this.jobRepository.bulkCreate(jobs, {
        transaction,
      });

      const projectUsers = await ProjectUserEntity.findAll({
        where: { projectId: createJobDto.projectId },
      });
      if (projectUsers && projectUsers.length > 0) {
        const jobUserRecords: any[] = [];
        createdJobs.forEach((job: any) => {
          projectUsers.forEach((pu: any) => {
            jobUserRecords.push({ jobId: job.id, userId: pu.userId });
          });
        });

        if (jobUserRecords.length > 0) {
          await JobUserEntity.bulkCreate(jobUserRecords, {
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
    purchaseOrderId: number,
    transaction: Transaction,
  ) {
    if (!purchaseOrderId) return;

    const po = await PurchaseOrder.findOne({
      where: { id: purchaseOrderId, tenantId: checkJob.tenantId },
    });

    if (!po) {
      throw new BadRequestException('tenancy mismatch');
    }

    const exists = await PurchaseOrderJobEntity.findOne({
      where: {
        purchaseOrderId,
        jobId: checkJob.id,
      },
      transaction,
    });

    if (!exists) {
      await PurchaseOrderJobEntity.create(
        { purchaseOrderId, jobId: checkJob.id },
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

    if (checkJob.status === JobStatus.Completed && newStatus === JobStatus.Closed) {
      checkJob.status = JobStatus.Closed;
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

      const checkJob = await this.jobRepository.findOneBy(
        { tenantId, uuid },
        { tracking: true },
      );

      if (!checkJob) {
        throw new NotFoundException('Job not found');
      }

      await this.validateJob(currentUser, updateJobDto);

      if (updateJobDto.purchaseOrderId) {
        await this.handlePurchaseOrderLink(checkJob, updateJobDto.purchaseOrderId, transaction);
      }

      if (updateJobDto.status) {
        await this.handleStatusTransition(checkJob, updateJobDto.status);
      }

      const { status, ...otherFields } = updateJobDto;
      Object.assign(checkJob, otherFields, { updatedById: userId });

      await checkJob.save({ transaction });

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
}
