import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseGuards,
  Patch,
} from '@nestjs/common';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { ProjectService } from '../services/project.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { CreateNestedProjectDto } from '../dto/create-nested-project.dto ';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UpdateNestedProjectDto } from '../dto/update-nested-project.dto';
import {
  ProjectFilterDto,
  ProjectJobsFilterDto,
} from '../dto/filter-project.dto';
import { BrandAdmin_PMGuard } from '../../auth/guards/brand-admin-pm.guard';
import {
  CreateTaskStatusDto,
  SortStatusesDto,
} from '../dto/create-task-status.dto';
import { UpdateProjectUsersDto } from '../dto/update-project-users.dto';
import { UserProjectsStatsDto } from '../dto/user-projects-status.dto';

@ApiBearerAuth()
@ApiTags('projects')
@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) { }

  @UseGuards(BrandAdmin_PMGuard)
  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createProjectDto: CreateProjectDto,
  ) {
    return await this.projectService.createProject(user, createProjectDto);
  }


  @Get('dashboard-user-projects-stats')
  async getUserProjectsStats(
    @GetUser() currentUser: CurrentUserDto,
    @Query() query: UserProjectsStatsDto,
  ) {
    return await this.projectService.getUserProjectsStats(currentUser, query);
  }

  // @Post('createNested')
  // async nestedCreate(
  //   @GetUser() user: CurrentUserDto,
  //   @Body() createProjectDto: CreateNestedProjectDto,
  // ) {
  //   return await this.projectService.createNestedProject(user, createProjectDto);
  // }

  @Get()
  async findAll(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Query() query: ProjectFilterDto,
  ) {
    const { clientId, ...paginationDto } = query;
    return await this.projectService.findAllProject(
      paginationDto,
      currentUser,
      clientId,
    );
  }

  @Get(':uuid/jobs')
  async projectJobs(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Query() paginationDto: ProjectJobsFilterDto,
  ) {
    return await this.projectService.listProjectJobs(user, uuid, paginationDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.projectService.findProjectByUuid(user, uuid);
  }

  @UseGuards(BrandAdmin_PMGuard)
  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateProjectDto: UpdateProjectDto,
  ) {
    return await this.projectService.updateProject(
      user,
      uuid,
      updateProjectDto,
    );
  }

  @UseGuards(BrandAdmin_PMGuard)
  @Put(':uuid/users')
  async updateUsers(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() body: UpdateProjectUsersDto,
  ) {
    return await this.projectService.updateProjectUsers(user, uuid, body);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.projectService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.projectService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.projectService.forceDelete(user, uuid);
  }

  @Post('statuses')
  async createStatus(@Body() dto: CreateTaskStatusDto) {
    return await this.projectService.createStatus(dto);
  }

  @Delete('statuses/:id')
  async deleteStatus(@Param('id') id: number) {
    return await this.projectService.deleteStatus(id);
  }

  @Patch('statuses/sort/:projectId')
  async sortStatuses(
    @Param('projectId') projectId: number,
    @Body() orderDto: SortStatusesDto,
  ) {
    return await this.projectService.sortStatuses(projectId, orderDto.ids);
  }

  @Get('statuses/:projectId')
  async getStatuses(@Param('projectId') projectId: number) {
    return await this.projectService.getStatuses(projectId);
  }
}
