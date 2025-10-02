import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
import { EntityName } from '../../../../app/shared/enums/entity-name.enum';
import { AddOnesService } from '../../../../app/shared/utils/addOnesService';
import { CustomFieldsService } from '../../setting/custom-fields/custom-fields.service';
import { CustomFieldValueEntity } from '../../setting/custom-fields/entities/custom-field-value.entity';
import { ClientOfficeEntity } from '../../client/entities/client-office.entity';
import { ClientOfficeService } from '../../client/services/client-office.service';
import { ProjectUserEntity } from '../../user/entities/project-users.entity';
import { TaskStatusEntity } from '../entities/task-status.entity';
import { InjectModel } from '@nestjs/sequelize';
import { CreateTaskStatusDto } from '../dto/create-task-status.dto';
import { ProjectEntity } from '../entities/project.entity';
import { Op } from 'sequelize';
import { ProjectJobsFilterDto } from '../dto/filter-project.dto';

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
    @InjectModel(TaskStatusEntity)
    private readonly taskStatusModel: typeof TaskStatusEntity,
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

      const { userIds, ...projectData } = createProjectDto;

      const project = await this.projectRepository.create(
        {
          ...projectData,
          tenantId,
          createdById: userId,
        },
        { transaction }
      );

      await this.createProjectFolder(currentUser, project.id, project.name);

      if (userIds && userIds.length > 0) {
        const projectUsers = userIds.map((id) => ({
          projectId: project.id,
          userId: id,
        }));

        await ProjectUserEntity.bulkCreate(projectUsers, { transaction });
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

            const jobEntities = targetLanguageWorkQuantities.map(({ targetLanguageId, workQuantity }) => ({
              ...jobData,
              tenantId,
              targetLanguageId,
              workQuantity,
              projectId: project.id,
            }));

            const createdJobs = await this.jobRepository.bulkCreate(jobEntities, { transaction });

            if (tasks && tasks.length > 0) {
              await Promise.all(
                createdJobs.map((jobEntity) => {
                  const taskEntities = tasks.map((task) => ({
                    ...task,
                    tenantId,
                    jobId: jobEntity.id,
                  }));
                  return this.taskRepository.bulkCreate(taskEntities, { transaction });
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
      await this.projectRepository.findAllBy(paginationDto, extendPaginationDto);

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

      if (Array.isArray(updateProjectDto.userIds)) {
        await project.$set('users', updateProjectDto.userIds, { transaction: t });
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
    paginationDto.filters.forEach(filter => {
      filterMap.set(filter.field, filter.value);
    });
  }

  const filters = {
    startDateFrom: filterMap.get('startDateFrom'),
    startDateTo: filterMap.get('startDateTo'),
    endDateFrom: filterMap.get('endDateFrom'),
    endDateTo: filterMap.get('endDateTo'),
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
  });

  if (!project) {
    throw new NotFoundException('Project not found');
  }

  return project;
}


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
    let order = dto.order;

    if (order === undefined) {
      const maxOrder = (await this.taskStatusModel.max('order', {
        where: { projectId: dto.projectId ?? null },
      })) as number | null;

      order = (maxOrder ?? 0) + 1;
    }

    return this.taskStatusModel.create({
      name: dto.name,
      order,
      projectId: dto.projectId,
    });
  }

  async deleteStatus(id: number) {
    // protect system statuses (1–4)
    if (id <= 4) {
      throw new BadRequestException('Default statuses cannot be deleted');
    }

    const status = await this.taskStatusModel.findByPk(id);
    if (!status) throw new NotFoundException('Status not found');

    await status.destroy();
    return 'Deleted successfully';
  }

  async sortStatuses(ids: number[]) {
    const fixedOrder = [1, 2, 3, 4];
    const seen = new Set<number>();
    let order = 1;
    let nextSystemIndex = 0;

    for (const id of ids) {
      if (seen.has(id)) continue;

      if (fixedOrder.includes(id)) {
        if (id === fixedOrder[nextSystemIndex]) {
          await this.taskStatusModel.update({ order }, { where: { id } });
          seen.add(id);
          order++;
          nextSystemIndex++;
        }
      } else {
        await this.taskStatusModel.update({ order }, { where: { id } });
        seen.add(id);
        order++;
      }
    }

    for (; nextSystemIndex < fixedOrder.length; nextSystemIndex++) {
      const id = fixedOrder[nextSystemIndex];
      if (!seen.has(id)) {
        await this.taskStatusModel.update({ order }, { where: { id } });
        seen.add(id);
        order++;
      }
    }

    return this.taskStatusModel.findAll({
      order: [['order', 'ASC']],
    });
  }


  async getStatuses(projectId: number) {
    return await TaskStatusEntity.findAll({
      where: {
        [Op.or]: [
          { projectId },
          { projectId: null }
        ],
      },
      order: [['order', 'ASC']],
    });
  }


}
