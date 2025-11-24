import {
  Controller,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Get,
  UseGuards,
  Query,
} from '@nestjs/common';
import { GetUser } from '../../../../app/shared/decorators/user.decorator';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { JobService } from '../services/jobs.service';
import { CreateJobDto } from '../dto/create-job.dto';
import { UpdateJobDto } from '../dto/update-job.dto';
import { UpdateJobUsersDto } from '../dto/update-job-users.dto';
import { Public } from '../../../../app/shared/decorators/public.decorator';
import { CreateProjectToolDto } from '../dto/create-project-tool.dto';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { BrandAdmin_PMGuard } from '../../auth/guards/brand-admin-pm.guard';
import { UserJobsFilterDto } from '../dto/user-jobs-filter.dto';
import { UserProjectsStatsDto } from '../dto/user-projects-status.dto';


@ApiBearerAuth()
@ApiTags('Jobs')
@Controller('jobs')
export class JobController {
  constructor(private readonly jobService: JobService) { }


  // dashboard endpoints
  @Get('dashboard-user-jobs')
  async getUserJobs(
    @GetUser() currentUser: CurrentUserDto,
    @Query() query: UserJobsFilterDto,
  ) {
    return await this.jobService.getUserJobs(currentUser, query);
  }

  @UseGuards(BrandAdmin_PMGuard)
  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createJobDto: CreateJobDto,
  ) {
    return await this.jobService.createJob(user, createJobDto);
  }

  @Public()
  @Post('tools')
  async createFromTools(@Body() createProjectToolDto: CreateProjectToolDto) {
    return await this.jobService.createJobFromTool(null, createProjectToolDto);
  }

  @Get(':uuid')
  async findOne(@GetUser() user: CurrentUserDto, @Param('uuid') uuid: string) {
    return await this.jobService.findJobDetails(user, uuid);
  }

  @Get(':uuid/tasks')
  async listJobTasks(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.jobService.listJobTasks(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateJobDto: UpdateJobDto,
  ) {
    return await this.jobService.updateJob(user, uuid, updateJobDto);
  }

  @Put(':uuid/users')
  async updateUsers(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() body: UpdateJobUsersDto,
  ) {
    return await this.jobService.updateJobUsers(user, uuid, body);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.jobService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.jobService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.jobService.forceDelete(user, uuid);
  }
}
