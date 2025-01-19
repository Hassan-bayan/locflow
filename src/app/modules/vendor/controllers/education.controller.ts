import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { EducationService } from '../services/education.service';
import { CreateEducationDto } from '../dtos/create-education.dto';
import { UpdateEducationDto } from '../dtos/update-education.dto';
import { ApiTags } from '@nestjs/swagger';


@ApiTags('vendors')
@Controller('vendor-education')
export class EducationController {
  constructor(private readonly educationService: EducationService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createEducationDto: CreateEducationDto,
  ) {
    return await this.educationService.create(user, createEducationDto);
  }

  @Get(':uuid')
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.educationService.findListEdu(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateEducationDto: UpdateEducationDto,
  ) {
    return await this.educationService.update(user, uuid, updateEducationDto);
  }

  @Delete(':uuid')
    async removeEducation(
      @GetUser('tenantId') user: CurrentUserDto,
      @Param('uuid') uuid: string,
    ) {
      return await this.educationService.delete(user,uuid);
    }
}
