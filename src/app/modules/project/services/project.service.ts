import { Injectable, NotFoundException } from '@nestjs/common';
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
    private readonly clientOfficeService: ClientOfficeService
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

  async findAllProject(paginationDto: PaginationDto, currentUser: any, clientId?: number) {
    const { limit, page } = paginationDto;
    const offset = (page - 1) * limit;
    const tenantId = currentUser.tenantId;

    const whereClause: any = {};

    if (tenantId) {
      whereClause.tenantId = tenantId;
    }

    const { rows, count } = await this.projectRepository.findAndCountAll({
      where: whereClause,
      limit,
      offset,
      order: [['createdAt', 'DESC']],
      include: [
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
        // {
        //   association: 'primaryPM',
        //   attributes: ['id', 'firstName', 'lastName', 'email'],
        // },
        {
          association: 'jobs',
          attributes: ['name'],
        },
      ],
    });

    const totalPages = Math.ceil(count / limit);

    return {
      items: rows,
      totalCount: count,
      totalPages,
      currentPage: page,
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


  async listProjectJobs(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const project = await this.projectRepository.getProjectJobs({
      uuid,
      tenantId,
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
}
