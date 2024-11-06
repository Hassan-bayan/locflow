import { PermissionRepository } from './../repositories/permission.repository';
import { Injectable } from '@nestjs/common';

@Injectable()
export class PermissionService {
  constructor(private readonly permissionRepository: PermissionRepository) {}

  async findAllPermissions() {
    const permissions = await this.permissionRepository.permissionsList();
    return permissions;
  }
}
