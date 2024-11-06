import { Injectable } from '@nestjs/common';
import { RoleEntity } from '../entities/role.entity';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { PermissionEntity } from '../entities/permission.entity';
import { Attributes, WhereOptions } from 'sequelize';

@Injectable()
export class RoleRepository extends BaseRepository<RoleEntity> {
  constructor(
    @InjectModel(RoleEntity)
    private readonly roleModel: typeof RoleEntity,
  ) {
    super(roleModel);
  }

  async findRoleBy(filters: WhereOptions<Attributes<RoleEntity>>) {
    const role = await this.roleModel.findOne({
      where: filters,
      include: {
        association: 'permissions',
        through: { attributes: [] },
      },
    });

    return role?.get({ plain: true }) ?? null;
  }

  async setPermissions(entity: RoleEntity, permissions: PermissionEntity[]) {
    return await entity.$set('permissions', permissions);
  }
}
