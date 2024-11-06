import { Injectable } from '@nestjs/common';
import { AccountTypeEntity } from '../entities';
import { InjectModel } from '@nestjs/sequelize';
import { BaseRepository } from 'src/app/shared/classes/base-repository';

@Injectable()
export class AccountTypeRepository extends BaseRepository<AccountTypeEntity> {
  constructor(
    @InjectModel(AccountTypeEntity)
    private readonly accountTypeModel: typeof AccountTypeEntity,
  ) {
    super(accountTypeModel);
  }
}
