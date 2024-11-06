import { Injectable } from '@nestjs/common';
import { UserEntity } from '../entities/user.entity';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { PermissionEntity } from '../entities/permission.entity';
import { Attributes, WhereOptions } from 'sequelize';
import { QueryOptionDto } from 'src/app/shared/dtos/query-option.dto';

@Injectable()
export class UserRepository extends BaseRepository<UserEntity> {
  constructor(
    @InjectModel(UserEntity)
    private readonly userModel: typeof UserEntity,
  ) {
    super(userModel);
  }

  async findByEmail(
    email: string,
    queryOption: QueryOptionDto = {
      tracking: false,
      include: [],
      exclude: [],
      relations: null,
    },
  ) {
    const { exclude, include } = queryOption;
    const user = await this.userModel.findOne({
      where: { email },
      include: [
        {
          association: 'permissions',
          attributes: ['name'],
          through: { attributes: [] },
        },
        {
          association: 'role',
          include: [
            {
              association: 'permissions',
              attributes: ['name'],
              through: { attributes: [] },
            },
          ],
        },
      ],
      attributes: {
        include,
        exclude,
      },
    });

    return user ? user.get({ plain: true }) : null;
  }

  async findUserBy(
    filters: WhereOptions<Attributes<UserEntity>>,
  ): Promise<UserEntity> {
    const user = await this.userModel.findOne({
      where: filters,
      include: [
        {
          association: 'permissions',
          through: { attributes: [] },
        },
        {
          association: 'role',
          include: [
            {
              association: 'permissions',
              through: { attributes: [] },
            },
          ],
        },
      ],
      attributes: {
        exclude: ['password'],
      },
    });

    return user?.get({ plain: true }) ?? null;
  }

  async setUserPermissions(
    entity: UserEntity,
    permissions: PermissionEntity[],
  ) {
    return await entity.$set('permissions', permissions);
  }

  async getUserRolePermissions(filters: WhereOptions<Attributes<UserEntity>>) {
    const user = await this.userModel.findOne({
      where: filters,
      include: [
        {
          association: 'role',
          include: [
            {
              attributes: ['name'],
              association: 'permissions',
              through: {
                attributes: [],
              },
            },
          ],
        },
        {
          association: 'permissions',
          attributes: ['name'],
        },
      ],
      attributes: {
        exclude: ['password'],
      },
    });

    return user;
  }
}
