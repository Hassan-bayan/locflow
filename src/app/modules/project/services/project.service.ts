import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProjectRepository } from '../repositories/project.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateProjectDto } from '../dto/create-project.dto';
import { Sequelize } from 'sequelize-typescript';
import { LookupService } from 'src/app/modules/setting/lookup/lookup.service';
import { UserService } from 'src/app/modules/user/services/user.service';
import { LookupTypeEnum } from 'src/app/modules/setting/lookup/enums/lookup.enum';
import { ClientService } from 'src/app/modules/client/services/client.service';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { UpdateProjectPeopleDto } from '../dto/update-project-people.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { FolderService } from 'src/app/modules/file-manager/services/folder.service';
import { CreateProjectToolDto } from '../dto/create-project-tool.dto';
import { CreateNestedProjectDto } from '../dto/create-nested-project.dto ';
import { JobRepository } from '../repositories/job.repository';
import { TaskRepository } from '../repositories/task.repository';
import { AddOnesService } from '../../../../app/shared/utils/addOnesService';
import { CustomFieldsService } from '../../setting/custom-fields/custom-fields.service';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { ClientOfficeService } from '../../client/services/client-office.service';
import { ProjectUserEntity } from '../../user/entities/project-users.entity';
import { InjectModel } from '@nestjs/sequelize';
import { JobEntity } from '../entities/job.entity';
import { TaskEntity } from '../entities/task.entity';
import { JobUserEntity } from '../../user/entities/job-users-entity';
import { TaskUserEntity } from '../../user/entities/task-users-entity';
import { CreateTaskStatusDto } from '../dto/create-task-status.dto';
import { ProjectEntity } from '../entities/project.entity';
import { TaskStatusTemplateEntity } from '../entities/task-status.entity';
import { ProjectTaskStatusEntity } from '../entities/project-task-status.entity';
import { ProjectJobsFilterDto } from '../dto/filter-project.dto';
import { UpdateProjectUsersDto } from '../dto/update-project-users.dto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { UserProjectsStatsDto } from '../dto/user-projects-status.dto';
import { ProjectStatusEnum } from '../enums/project-status.enum';

@Injectable()
export class ProjectService extends BaseService {
  constructor(
    private readonly projectRepository: ProjectRepository,
    private readonly jobRepository: JobRepository,
    private readonly taskRepository: TaskRepository,
    private readonly lookupService: LookupService,
    private readonly userService: UserService,
    private readonly clientService: ClientService,
    private readonly folderService: FolderService,
    private readonly sequelize: Sequelize,
    private readonly addOnesService: AddOnesService,
    private readonly customFieldsService: CustomFieldsService,
    private readonly clientOfficeService: ClientOfficeService,
    @InjectModel(TaskStatusTemplateEntity)
    private readonly taskStatusModel: typeof TaskStatusTemplateEntity,

    @InjectModel(ProjectTaskStatusEntity)
    private readonly projectTaskStatusModel: typeof ProjectTaskStatusEntity,
  ) {
    super(projectRepository);
  }

  private async validateProject(
    currentUser: CurrentUserDto,
    createProjectDto: CreateProjectDto | UpdateProjectDto,
  ) {
    // check client if exists
    if (createProjectDto.clientOfficeId) {
      await this.clientOfficeService.findOneById(
        currentUser,
        createProjectDto.clientOfficeId,
      );
    }

    if (createProjectDto.primaryPMId) {
      await this.userService.findOneById(
        currentUser,
        createProjectDto.primaryPMId,
      );
    }
    // check specialization
    if (createProjectDto.specializationId) {
      await this.lookupService.findLookupBy(
        currentUser,
        createProjectDto.specializationId,
        LookupTypeEnum.SPECIALIZATION,
      );
    }

    if (createProjectDto.accountId) {
      await this.lookupService.findLookupBy(
        currentUser,
        createProjectDto.accountId,
        LookupTypeEnum.ACCOUNT,
      );
    }

    if (createProjectDto.secondaryPMId) {
      await this.userService.findOneById(
        currentUser,
        createProjectDto.secondaryPMId,
      );
    }
  }

  async createProject(
    currentUser: CurrentUserDto,
    createProjectDto: CreateProjectDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      await this.validateProject(currentUser, createProjectDto);
      const { tenantId, userId } = currentUser;

      const { users, ...projectData } = createProjectDto as any;

      const project = await this.projectRepository.create(
        {
          ...projectData,
          tenantId,
          createdById: userId,
        },
        { transaction },
      );

      await this.createProjectFolder(currentUser, project.id, project.name);

      if (users && users.length > 0) {
        const projectUsersWithRoles = users.map((u: any) => ({
          projectId: project.id,
          userId: u.userId,
          role: u.role,
        }));

        await ProjectUserEntity.bulkCreate(projectUsersWithRoles, {
          transaction,
          ignoreDuplicates: true,
        });
      }

      return project;
    });
  }

  async createNestedProject(
    currentUser: CurrentUserDto,
    createProjectDto: CreateNestedProjectDto,
  ) {
    const transaction = await this.sequelize.transaction();

    try {
      const { tenantId, userId } = currentUser;
      const { jobs, ...projectData } = createProjectDto;

      const project = await this.projectRepository.create(
        {
          ...projectData,
          tenantId,
          createdById: userId,
        },
        { transaction },
      );

      if (jobs && jobs.length > 0) {
        await Promise.all(
          jobs.map(async (job) => {
            const { tasks, targetLanguageWorkQuantities, ...jobData } = job;

            const jobEntities = targetLanguageWorkQuantities.map(
              ({ targetLanguageId, workQuantity }) => ({
                ...jobData,
                tenantId,
                targetLanguageId,
                workQuantity,
                projectId: project.id,
              }),
            );

            const createdJobs = await this.jobRepository.bulkCreate(
              jobEntities,
              { transaction },
            );

            if (tasks && tasks.length > 0) {
              await Promise.all(
                createdJobs.map((jobEntity) => {
                  const taskEntities = tasks.map((task) => ({
                    ...task,
                    tenantId,
                    jobId: jobEntity.id,
                  }));
                  return this.taskRepository.bulkCreate(taskEntities, {
                    transaction,
                  });
                }),
              );
            }
          }),
        );
      }

      await this.createProjectFolder(currentUser, project.id, project.name);

      if (createProjectDto.customFieldValues?.length) {
        await this.customFieldsService.createCustomField({
          customFieldValues: createProjectDto.customFieldValues,
          entityId: project.id,
          model: CustomFieldValueEntity,
        });
      }

      await transaction.commit();
      return project;
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  async createProjectFromTools(createProjectToolDto: CreateProjectToolDto) {
    const { dueDate, projectName, description } = createProjectToolDto;
    const client = await this.clientService.findClientByNameOrCreate(
      { tenantId: 1 },
      createProjectToolDto.clientName,
      {
        name: createProjectToolDto.clientName,
        email: createProjectToolDto.clientEmail,
        individual: true,
      },
    );

    const project = await this.projectRepository.create({
      name: projectName,
      tenantId: 1,
      createdById: 2,
      deadline: dueDate,
      description,
      clientOfficeId: client.id,
      // primaryPMId: 2,
    });
    await this.createProjectFolder({ tenantId: 1 }, project.id, project.name);

    return project;
  }

  async findAllProject(
    paginationDto: PaginationDto,
    currentUser: any,
    clientId?: number,
  ) {
    const tenantId = currentUser.tenantId;

    const extendPaginationDto = {
      relations: [
        {
          association: 'clientOffice',
          attributes: ['id', 'name'],
          required: true,
          include: clientId
            ? [
              {
                association: 'client',
                attributes: [],
                where: { id: clientId },
                required: true,
              },
            ]
            : [],
        },
        {
          association: 'jobs',
          attributes: ['name'],
        },
      ],
      select: [],
      exclude: [],
      softDelete: false,
      groupBy: [],
    };

    if (tenantId) {
      paginationDto.filters = [
        ...(paginationDto.filters || []),
        { field: 'tenantId', value: tenantId, operator: 'equals' },
      ];
    }

    const { data, totalCount, totalPage } =
      await this.projectRepository.findAllBy(
        paginationDto,
        extendPaginationDto,
      );

    return {
      items: data,
      totalCount,
      totalPages: totalPage,
      currentPage: paginationDto.page,
    };
  }

  async updateProject(
    currentUser: CurrentUserDto,
    uuid: string,
    updateProjectDto: UpdateProjectDto,
  ) {
    return await this.sequelize.transaction(async (t) => {
      await this.validateProject(currentUser, updateProjectDto);
      const { tenantId, userId } = currentUser;

      const project = await this.projectRepository.findOneBy(
        { uuid, tenantId },
        { tracking: true },
      );
      if (!project) throw new NotFoundException('Project not found');

      Object.assign(project, {
        ...updateProjectDto,
        updatedById: userId,
      });

      await project.save({ transaction: t });

      if (Array.isArray((updateProjectDto as any).users)) {
        const ids = (updateProjectDto as any).users.map((u: any) => u.userId);
        await project.$set('users', ids, {
          transaction: t,
        });
      }

      return project;
    });
  }

  async findProjectByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;

    const whereClause: any = { uuid };

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    const project = await this.projectRepository.projectDetails(whereClause);

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async listProjectJobs(
    currentUser: CurrentUserDto,
    uuid: string,
    paginationDto: ProjectJobsFilterDto,
  ) {
    const { tenantId } = currentUser;

    const filterMap = new Map<string, any>();
    if (paginationDto.filters && paginationDto.filters.length > 0) {
      paginationDto.filters.forEach((filter) => {
        filterMap.set(filter.field, filter.value);
      });
    }

    const filters = {
      startDate: filterMap.get('startDate'),
      endDate: filterMap.get('endDate'),
      sourceLanguageId: filterMap.get('sourceLanguageId')
        ? Number(filterMap.get('sourceLanguageId'))
        : undefined,
      targetLanguageId: filterMap.get('targetLanguageId')
        ? Number(filterMap.get('targetLanguageId'))
        : undefined,
    };

    const project = await this.projectRepository.getProjectJobs({
      uuid,
      tenantId,
      filters,
      page: paginationDto.page,
      limit: paginationDto.limit,
      search: paginationDto.search,
      searchBy: paginationDto.searchBy,
      orderBy: paginationDto.orderBy,
      order: paginationDto.order,
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  // try here to update status which is not belong to project
  async updateProjectPeople(
    currentUser: CurrentUserDto,
    uuid: string,
    updateProjectPeopleDto: UpdateProjectPeopleDto,
  ) {
    const { tenantId } = currentUser;
    const project = await this.projectRepository.findOneBy(
      {
        uuid,
        tenantId,
      },
      // { tracking: true },
    );

    if (!project) {
      throw new NotFoundException('Project not found');
    }
    if (updateProjectPeopleDto.accountManagerId) {
      await this.userService.findOneById(
        currentUser,
        updateProjectPeopleDto.accountManagerId,
      );
    }

    if (updateProjectPeopleDto.salesPersonId) {
      await this.userService.findOneById(
        currentUser,
        updateProjectPeopleDto.salesPersonId,
      );
    }

    Object.assign(project, updateProjectPeopleDto);

    return await this.projectRepository.save(project);
  }

  private async createProjectFolder(
    currentUser: CurrentUserDto,
    projectId: number,
    projectName: string,
  ) {
    await this.folderService.createFolder(currentUser, {
      name: projectName,
      referenceType: 'project',
      referenceId: projectId,
    });

    // await this.folderService.createFolder(currentUser, {
    //   name: 'In',
    //   parentId: rootFolder.id,
    // });

    // await this.folderService.createFolder(currentUser, {
    //   name: 'Out',
    //   parentId: rootFolder.id,
    // });
  }

  async createStatus(dto: CreateTaskStatusDto) {
    // 🔒 Ensure default system statuses (1-4) exist for this project
    await this.ensureDefaultStatusesForProject(dto.projectId);

    // 1️⃣ Create template entry (system-level definition)
    const template = await this.taskStatusModel.create({
      name: dto.name,
    });

    // 2️⃣ Determine order for project-level entry
    let order = dto.order;
    if (order === undefined) {
      const maxOrder = (await this.projectTaskStatusModel.max('order', {
        where: { projectId: dto.projectId },
      })) as number | null;

      order = (maxOrder ?? 4) + 1; // system statuses are 1–4
    }

    // 3️⃣ Create project-specific entry
    const projectStatus = await this.projectTaskStatusModel.create({
      projectId: dto.projectId,
      statusTemplateId: template.id,
      order,
    });

    return {
      template,
      projectStatus,
    };
  }

  // 🆕 Helper method to ensure default statuses exist
  private async ensureDefaultStatusesForProject(projectId: number) {
    const SYSTEM_STATUS_IDS = [1, 2, 3, 4];

    // ✅ First, verify these template IDs actually exist
    const existingTemplates = await this.taskStatusModel.findAll({
      where: {
        id: SYSTEM_STATUS_IDS,
      },
      attributes: ['id'],
    });

    const validTemplateIds = existingTemplates.map((t) => t.id);

    if (validTemplateIds.length === 0) {
      return;
    }

    // Find which system statuses are already linked to this project
    const existingStatuses = await this.projectTaskStatusModel.findAll({
      where: {
        projectId,
        statusTemplateId: validTemplateIds,
      },
      attributes: ['statusTemplateId'],
    });

    const existingIds = new Set(
      existingStatuses.map((s) => s.statusTemplateId),
    );

    // Find missing system statuses (from valid templates only)
    const missingIds = validTemplateIds.filter((id) => !existingIds.has(id));

    // Insert missing statuses with ignoreDuplicates to prevent conflicts
    if (missingIds.length > 0) {
      const recordsToInsert = missingIds.map((statusTemplateId) => ({
        projectId,
        statusTemplateId,
        order: statusTemplateId,
      }));

      await this.projectTaskStatusModel.bulkCreate(recordsToInsert, {
        ignoreDuplicates: true, // ✅ Prevent duplicates
      });
    }
  }

  async deleteStatus(id: number) {
    if (id <= 4) {
      throw new BadRequestException('Default statuses cannot be deleted');
    }

    const status = await this.taskStatusModel.findByPk(id);
    if (!status) throw new NotFoundException('Status not found');

    await status.destroy();
    return 'Deleted successfully';
  }

  async sortStatuses(projectId: number, ids: number[]) {
    await this.ensureDefaultStatusesForProject(projectId);

    const fixedOrder = [1, 2, 3, 4]; // system templateIds
    const seen = new Set<number>();
    let order = 1;
    let nextSystemIndex = 0;

    for (const templateId of ids) {
      if (seen.has(templateId)) continue;

      if (fixedOrder.includes(templateId)) {
        if (templateId === fixedOrder[nextSystemIndex]) {
          await this.projectTaskStatusModel.update(
            { order },
            {
              where: { projectId, statusTemplateId: templateId },
            },
          );
          seen.add(templateId);
          order++;
          nextSystemIndex++;
        }
      } else {
        // ✅ custom statuses: still update using statusTemplateId, not project_task_status.id
        await this.projectTaskStatusModel.update(
          { order },
          {
            where: { projectId, statusTemplateId: templateId },
          },
        );
        seen.add(templateId);
        order++;
      }
    }

    // ✅ update remaining system statuses
    for (; nextSystemIndex < fixedOrder.length; nextSystemIndex++) {
      const systemId = fixedOrder[nextSystemIndex];
      if (!seen.has(systemId)) {
        await this.projectTaskStatusModel.update(
          { order },
          {
            where: { projectId, statusTemplateId: systemId },
          },
        );
        seen.add(systemId);
        order++;
      }
    }

    return this.projectTaskStatusModel.findAll({
      where: { projectId },
      include: [{ model: this.taskStatusModel, as: 'template' }],
      order: [['order', 'ASC']],
    });
  }

  async getStatuses(projectId: number) {
    await this.ensureDefaultStatusesForProject(projectId);

    const projectTaskStatuses = await ProjectTaskStatusEntity.findAll({
      where: { projectId },
      include: [
        {
          model: TaskStatusTemplateEntity,
          as: 'template',
          attributes: ['id', 'name'],
        },
      ],
      order: [['order', 'ASC']],
    });

    return projectTaskStatuses;
  }

  async updateProjectUsers(
    currentUser: CurrentUserDto,
    uuid: string,
    body: UpdateProjectUsersDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId } = currentUser;

      const project = await this.projectRepository.findOneBy({
        uuid,
        tenantId,
      });

      if (!project) {
        throw new NotFoundException('Project not found');
      }

      const existing = await ProjectUserEntity.findAll({
        where: { projectId: project.id },
        transaction,
      });

      const existingIds = existing.map((r) => r.userId);
      const newUsers = Array.isArray(body.users) ? body.users : [];
      const newIds = newUsers.map((u) => u.userId);

      const toAdd = newUsers.filter((u) => !existingIds.includes(u.userId));
      const toRemove = existingIds.filter((id) => !newIds.includes(id));

      if (toRemove.length > 0) {
        await ProjectUserEntity.destroy({
          where: { projectId: project.id, userId: toRemove },
          transaction,
        });
      }

      if (toAdd.length > 0) {
        const records = toAdd.map((u) => ({
          projectId: project.id,
          userId: u.userId,
          role: u.role,
        }));
        await ProjectUserEntity.bulkCreate(records, {
          transaction,
          ignoreDuplicates: true,
        });
      }

      // if propagate flag is set, update all jobs and tasks under this project
      if (body.propagate) {
        const jobs = await JobEntity.findAll({
          where: { projectId: project.id },
          attributes: ['id'],
        });
        const jobIds = jobs.map((j: any) => j.id);

        if (jobIds.length > 0) {
          // remove users not in new list from job-users
          await JobUserEntity.destroy({
            where: { jobId: jobIds, userId: toRemove },
            transaction,
          });

          // add new users to each job
          const jobUserRecords: any[] = [];
          jobIds.forEach((jobId) => {
            toAdd.forEach((u) =>
              jobUserRecords.push({ jobId, userId: u.userId, role: u.role }),
            );
          });
          if (jobUserRecords.length > 0) {
            await JobUserEntity.bulkCreate(jobUserRecords, {
              transaction,
              ignoreDuplicates: true,
            });
          }

          // update tasks under those jobs
          const tasks = await TaskEntity.findAll({
            where: { jobId: jobIds },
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
                taskUserRecords.push({
                  taskId,
                  userId: u.userId,
                  role: u.role,
                }),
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
      }

      return this.findProjectByUuid(currentUser, uuid);
    });
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async markDelayedProjects() {
    try {
      const now = new Date();

      await ProjectEntity.sequelize.query(
        `
      UPDATE "projects" AS p
      SET "isDelayed" = TRUE
      WHERE p."isDelayed" = FALSE
      AND p."deadline" < :now
      AND EXISTS (
          SELECT 1 FROM "jobs" j
          WHERE j."projectId" = p."id"
          AND j."status" <> 'Completed'
      )
      `,
        { replacements: { now } }
      );
    } catch (error) {
      console.error('Error running delayed project cron:', error);
    }
  }

  async getUserProjectsStats(currentUser: CurrentUserDto, filterDto: UserProjectsStatsDto) {
    const { tenantId } = currentUser;
    const { userId, startDate, endDate } = filterDto;

    const result = await this.projectRepository.getUserProjectsStats(
      userId,
      tenantId,
      startDate,
      endDate,
    );

    return {
      data: result.grouped.map(g => ({
        status: g.status,
        count: Number(g.count),
      })),
      delayed: result.delayedCount,
    };
  }
}
