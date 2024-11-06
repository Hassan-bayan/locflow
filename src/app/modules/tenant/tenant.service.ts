import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CreateTenantDto } from './dtos/create-tenant.dto';
import { TenantRepository } from './repositories/tenant.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import { promises as fs } from 'fs';
import * as path from 'path';

@Injectable()
export class TenantService {
  constructor(private readonly tenantRepository: TenantRepository) {}

  async findAllTenants(paginationDto: PaginationDto) {
    const tenant = await this.tenantRepository.findAllBy(paginationDto);
    return tenant;
  }

  async createTenant(createTenantDto: CreateTenantDto) {
    return await this.tenantRepository.create(createTenantDto);
  }

  async updateTenant(tenantId: number, createTenantDto: CreateTenantDto) {
    const tenant = await this.tenantRepository.findOneBy(
      {
        id: tenantId,
      },
      { tracking: true },
    );
    if (!tenant) {
      throw new NotFoundException();
    }
    Object.assign(tenant, createTenantDto);
    return await this.tenantRepository.save(tenant);
  }

  async updateLogo(tenantId: number, file: Express.Multer.File) {
    const checkTenant = await this.tenantRepository.findOneBy({ id: tenantId });
    if (!checkTenant) {
      throw new NotFoundException();
    }
    const uploadDir = path.join(__dirname, '../../../uploads');
    // upload file
    await fs.mkdir(uploadDir, { recursive: true });
    const fileName = `${Date.now()}_${file.originalname}`;
    const filePath = path.join(uploadDir, fileName);
    await fs.writeFile(filePath, file.buffer);

    // update database
    checkTenant.logo = `/uploads/${fileName}`;
    await this.tenantRepository.save(checkTenant);
  }

  async activationTenant(tenantId: number) {
    const tenant = await this.tenantRepository.findOneBy(
      { id: tenantId },
      { tracking: true },
    );
    if (!tenant) {
      throw new NotFoundException();
    }

    tenant.active = !tenant.active;
    return await this.tenantRepository.save(tenant);
  }

  async findTenantById(id: number) {
    const tenant = await this.tenantRepository.findOneBy({
      id,
    });
    if (!tenant) {
      throw new NotFoundException();
    }
    return tenant;
  }

  async findTenantByName(name: string) {
    const tenant = await this.tenantRepository.findOneBy({ name });
    if (!tenant) {
      throw new NotFoundException();
    }
    return tenant;
  }

  async deleteTenant(tenantId: number) {
    const result = await this.tenantRepository.delete({
      tenantId,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }
}
