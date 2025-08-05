import { PermissionRepository } from '../repositories/permission.repository';
import { CreateRoleDto } from '../dtos/create-role.dto';
import { RoleEntity } from '../entities/role.entity';
import { RoleRepository } from '../repositories/role.repository';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { Sequelize } from 'sequelize-typescript';
import { BaseService } from 'src/app/shared/classes/base-service';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Injectable()
export class RoleService extends BaseService {
  
  constructor(
    private readonly roleRepository: RoleRepository,
    private readonly permissionRepository: PermissionRepository,
    private readonly sequelize: Sequelize,
  ) {
    super(roleRepository);
  }

  async findAllRoles(paginationDto: PaginationDto) {
    return await this.roleRepository.findAllBy(paginationDto)
  }

  async createRole(
    user: CurrentUserDto,
    createRoleDto: CreateRoleDto,
  ): Promise<RoleEntity> {
    return await this.sequelize.transaction(async () => {
      const { name, permissions } = createRoleDto;
      const { tenantId } = user;
      const role = await this.roleRepository.findOneBy({
        name,
        tenantId,
      });

      if (role) {
        throw new BadRequestException('This role already exsits');
      }
      const checkPermissions =
        await this.permissionRepository.findPermissionsByName(permissions);

      if (checkPermissions.length !== permissions.length) {
        throw new NotFoundException('One or more permissions not found');
      }

      const newRole = await this.roleRepository.create({
        name: createRoleDto.name,
      });
      await this.roleRepository.setPermissions(newRole, checkPermissions);
      return newRole;
    });
  }

  async findRoleByUuid(
    user: CurrentUserDto,
    id: string,
  ): Promise<RoleEntity> {
    const { tenantId } = user;
    const role = await this.roleRepository.findRoleBy({
      id,
      tenantId,
    });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async updateRole(
    user: CurrentUserDto,
    id: string,
    createRoleDto: CreateRoleDto,
  ): Promise<RoleEntity> {
    return await this.sequelize.transaction(async () => {
      const { name, permissions } = createRoleDto;
      const role = await this.roleRepository.findOneBy({
        id,
      });
      const checkPermissions =
        await this.permissionRepository.findPermissionsByName(permissions);
      if (checkPermissions.length !== permissions.length) {
        throw new NotFoundException('One or more permissions not found');
      }
      role.name = name;

      const updatedRole = await this.roleRepository.update({ id }, role);
      await this.roleRepository.setPermissions(updatedRole, checkPermissions);
      return updatedRole;
    });
  }
}
