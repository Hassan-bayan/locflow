import { Injectable } from '@nestjs/common';
import { PermissionEntity } from '../entities/permission.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { Op } from 'sequelize';

@Injectable()
export class PermissionRepository extends BaseRepository<PermissionEntity> {
  constructor(
    @InjectModel(PermissionEntity)
    private readonly permissionModel: typeof PermissionEntity,
  ) {
    super(permissionModel);
  }

  async permissionsList(
    filters: WhereOptions<Attributes<PermissionEntity>> = null,
  ) {
    const permissions = await this.permissionModel.findAll({
      where: filters,
    });

    return permissions;
  }

  async findPermissionsByName(filters: Array<string>) {
    const permissions = await this.permissionModel.findAll({
      where: {
        name: {
          [Op.in]: filters,
        },
      },
    });

    return permissions;
  }
}
