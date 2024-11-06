import { CreateTenantDto } from './dtos/create-tenant.dto';
import { TenantService } from './tenant.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { ApiTags } from '@nestjs/swagger';
import { Express } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('tenants')
@Controller('tenants')
export class TenantController {
  constructor(private readonly tenantService: TenantService) {}

  @Get()
  async findAll(@Query() paginationDto: PaginationDto) {
    const res = await this.tenantService.findAllTenants(paginationDto);

    return res;
  }
  @Post()
  async create(@Body() createTenantDto: CreateTenantDto) {
    const res = await this.tenantService.createTenant(createTenantDto);
    return res;
  }

  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() createTenantDto: CreateTenantDto,
  ) {
    const res = await this.tenantService.updateTenant(id, createTenantDto);

    return res;
  }
  @Post(':id/upload-logo')
  @UseInterceptors(FileInterceptor('logo'))
  async uploadLogo(
    @Param('id') id: number,
    @UploadedFile() file: Express.Multer.File,
  ) {
    await this.tenantService.updateLogo(id, file);
  }

  @Put(':id/activate')
  async activation(@Param('id') id: number) {
    const res = await this.tenantService.activationTenant(id);

    return res;
  }

  @Get(':id')
  async findOne(@Param('id') id: number) {
    const res = await this.tenantService.findTenantById(id);
    return res;
  }

  @Delete(':id')
  async delete(@Param('id') id: number) {
    const res = await this.tenantService.deleteTenant(id);
    return res;
  }
}
