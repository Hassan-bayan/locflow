import { BadRequestException, HttpException, Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../entities/user.entity';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserDto } from '../dtos/create-user.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import { RoleRepository } from '../repositories/role.repository';
import { PermissionRepository } from '../repositories/permission.repository';
import { AssignRoleDto } from '../dtos/assign-role.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { Sequelize } from 'sequelize-typescript';
import { BaseService } from 'src/app/shared/classes/base-service';
import { ClientEntity } from '../../client/entities/client.entity';
import { RoleEntity } from '../entities/role.entity';

@Injectable()
export class UserService extends BaseService {
  constructor(
    private readonly sequelize: Sequelize,
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository,
    private readonly permissionRepository: PermissionRepository,
  ) {
    super(userRepository);
  }

  async findAllUsers(user: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId, roleId } = user;

    if (!paginationDto.filters) {
      paginationDto.filters = [];
    }

    if (tenantId) {
      paginationDto.filters.push({
        field: 'tenantId',
        value: tenantId,
      });
    }

    const users = await this.userRepository.findAllBy(paginationDto, {
      exclude: ['password'],
      relations: [
        {
          model: RoleEntity,
          as: 'role',
          attributes: ['id', 'name'],
        },
      ],
    });

    return users;
  }

  async findOneUserByUUID(user: CurrentUserDto, uuid: string) {
    const { tenantId } = user;
    const query: any = { uuid };

    if (tenantId !== null && tenantId !== undefined) {
      query.tenantId = tenantId;
    }

    const data = await this.userRepository.findOneBy(query, {
      relations: [
        {
          model: RoleEntity,
          as: 'role',
          attributes: ['id', 'name'],
        },
      ],
      exclude: ['password'],
    });

    if (!data) {
      throw new NotFoundException(`${this.userRepository.entityName} Not Found`);
    }

    return data;
  }

  async createUser(currentUser: CurrentUserDto, createUserDto: CreateUserDto) {
    return await this.sequelize.transaction(async () => {
      const rolesThatRequireTenant = [2, 3, 8, 9, 10]; // Admin, PM, AM, VM, BD
      const targetRoleId = createUserDto.roleId;
      const creatorTenantId = currentUser.tenantId;
      const creatorRoleId = currentUser.roleId;
      const isSuperAdmin = Number(creatorRoleId) === 1;

      // Only superadmins can create other superadmins
      if (targetRoleId === 1 && !isSuperAdmin) {
        throw new BadRequestException('Only a Superadmin can create another Superadmin');
      }

      // Role-based creation restrictions for non-superadmins
      if (!isSuperAdmin) {
        switch (Number(creatorRoleId)) {
          case 2: // Brand Manager
            if (![3, 8, 9].includes(targetRoleId)) {
              throw new BadRequestException('Brand Manager can only create PMs, AMs, or VMs');
            }
            break;

          case 8: // Account Manager
            if (targetRoleId !== 11) {
              throw new BadRequestException('Account Managers can only create Clients');
            }
            break;

          case 9: // Vendor Manager
            if (targetRoleId !== 4) {
              throw new BadRequestException('Vendor Managers can only create Vendors');
            }
            break;

          case 10: // Business Developer
            if (targetRoleId !== 11) {
              throw new BadRequestException('Business Developers can only create Clients');
            }
            break;

          default:
            throw new BadRequestException('You are not authorized to create users');
        }
      }

      const isTenantRequired = rolesThatRequireTenant.includes(targetRoleId);
      const isCreatingClientByBD = Number(creatorRoleId) === 10 && targetRoleId === 11;

      if (isSuperAdmin) {
        if (isTenantRequired && !createUserDto.tenantId) {
          throw new BadRequestException(
            'Superadmin must provide tenantId when creating Admin, PM, AM, VM, or BD users',
          );
        }
        createUserDto.tenantId = isTenantRequired ? createUserDto.tenantId : null;
      } else {
        // Non-superadmin
        createUserDto.tenantId = isCreatingClientByBD ? null : creatorTenantId;
      }


      const newUser = new UserEntity();
      Object.assign(newUser, createUserDto);

      const createdUser = await this.userRepository.create(
        newUser.get({ plain: true }),
      );

      // to be changed to signal
      if (createUserDto.roleId === 11) {
        await ClientEntity.create({
          userId: createdUser.id,
          email: createdUser.email,
          name: `${createdUser.firstName ?? ''} ${createdUser.lastName ?? ''}`.trim(),
          accountManagerId: currentUser.userId,
          tenantId: createdUser.tenantId
        });
      }

      await this.assignRoleToUser(currentUser, createdUser, {
        roleId: createUserDto.roleId,
        permissions: createUserDto.permissions,
      });

      const user = createdUser.get({ plain: true });

      delete user.password;
      return user
    });
  }

  async findUserByEmail(email: string) {
    const user = await this.userRepository.findByEmail(email, {
      exclude: ['password'],
    });
    if (!user) {
      throw new NotFoundException();
    }
    return user;
  }

  async getUserRolesAndPermissions(currentUser: CurrentUserDto, id: number) {
    const { tenantId } = currentUser;

    const query = {
      id,
    };
    if (tenantId) {
      query['tenantId'] = tenantId;
    }
    const user = await this.userRepository.getUserRolePermissions(query);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getUserPermissions(userId: number, currUser: CurrentUserDto) {
    const user = await this.getUserRolesAndPermissions(currUser, userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const permissions = [];
    user?.permissions?.forEach((opt) => {
      permissions.push(opt.name);
    });
    user?.role?.permissions?.forEach((opt) => {
      permissions.push(opt.name);
    });

    return permissions;
  }

  async assignPermissionsToUser(
    user: CurrentUserDto,
    userId: number,
    assignRoleDto: AssignRoleDto,
  ) {
    const { roleId, permissions } = assignRoleDto;
    const { tenantId } = user;

    const checkuser = await this.userRepository.findOneBy(
      {
        id: userId,
        tenantId,
      },
      { tracking: true },
    );

    if (!checkuser) {
      throw new NotFoundException('User not found');
    }

    const checkRoles = await this.roleRepository.findOneBy({
      name: roleId,
      tenantId,
    });

    if (!checkRoles) {
      throw new NotFoundException('Role not found');
    }

    if (permissions?.length > 0) {
      const checkPermissions =
        await this.permissionRepository.findPermissionsByName(permissions);

      if (checkPermissions.length !== permissions.length) {
        throw new NotFoundException('One or more permissions not found');
      }

      await this.userRepository.setUserPermissions(checkuser, checkPermissions);
    }

    checkuser.roleId = checkRoles.id;
    return await this.userRepository.save(checkuser);
  }

  async assignRoleToUser(
    user: CurrentUserDto,
    createdUser: UserEntity,
    assignRoleDto: AssignRoleDto,
  ) {
    const { roleId, permissions } = assignRoleDto;
    const { tenantId } = user;

    const checkRoles = await this.roleRepository.findOneBy({
      id: roleId,
      // tenantId,
    });

    if (!checkRoles) {
      throw new NotFoundException('Role not found');
    }

    if (permissions?.length > 0) {
      const checkPermissions =
        await this.permissionRepository.findPermissionsByName(permissions);

      if (checkPermissions.length !== permissions.length) {
        throw new NotFoundException('One or more permissions not found');
      }

      await this.userRepository.setUserPermissions(
        createdUser,
        checkPermissions,
      );
    }

    createdUser.roleId = checkRoles.id;
    return await this.userRepository.save(createdUser);
  }

  async updateUser(
    user: CurrentUserDto,
    uuid: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserEntity> {
    return await this.sequelize.transaction(async () => {
      const { tenantId } = user;
      const query = { uuid };

      if (tenantId) {
        query['tenantId'] = tenantId;
      }

      const checkuser = await this.userRepository.findOneBy(query, {
        tracking: true,
      });
      if (!checkuser) {
        throw new NotFoundException('User not found');
      }

      Object.assign(checkuser, updateUserDto);
      const updatedUser = await this.userRepository.save(checkuser);
      delete updatedUser.password;
      return updatedUser;
    });
  }
}
