import { Injectable } from '@nestjs/common';
import { AccountEntity } from '../entities';
import { InjectModel } from '@nestjs/sequelize';
import { Attributes, WhereOptions } from 'sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { Op } from 'sequelize';

@Injectable()
export class AccountRepository extends BaseRepository<AccountEntity> {
  constructor(
    @InjectModel(AccountEntity)
    private readonly accountModel: typeof AccountEntity,
  ) {
    super(accountModel);
  }

  async findListAccountsByInIds(tenantId: number, ids: number[]) {
    return await this.accountModel.findAll({
      where: {
        tenantId,
        id: {
          [Op.in]: ids,
        },
      },
      attributes: ['id'],
      raw: true,
    });
  }

  async update(
    filter: WhereOptions<Attributes<AccountEntity>>,
    updateData: Partial<AccountEntity>,
  ) {
    const [numberOfAffectedRows, [updatedAccount]] =
      await this.accountModel.update(updateData, {
        where: filter,
        returning: true,
      });

    return updatedAccount;
  }
}
