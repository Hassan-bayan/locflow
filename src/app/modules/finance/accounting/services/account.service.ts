import { Sequelize } from 'sequelize-typescript';
import { AccountRepository } from '../repositories';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CreateAccountDto, UpdateAccountDto } from '../dtos';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { CurrencyService } from 'src/app/modules/setting/currency/currency.service';
import { AccountTypeRepository } from '../repositories/account-type.repository';

@Injectable()
export class AccountService extends BaseService {
  
  constructor(
    private readonly sequelize: Sequelize,
    private readonly accountRepository: AccountRepository,
    private readonly accountTypeRepository: AccountTypeRepository,
    private readonly currencyService: CurrencyService,
  ) {
    super(accountRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    accountDto: UpdateAccountDto,
  ) {
    const { tenantId } = currentUser;
    let checkAccountName = null;
    let checkAccountCode = null;
    if (accountDto.name) {
      checkAccountName = await this.accountRepository.findOneBy(
        {
          tenantId,
          name: accountDto.name,
        },
        { include: ['id', 'name'] },
      );
    }

    if (accountDto.code) {
      checkAccountCode = await this.accountRepository.findOneBy(
        {
          tenantId,
          code: accountDto.code,
        },
        { include: ['id', 'code'] },
      );
    }

    if (
      (checkAccountCode && checkAccountCode?.code !== accountDto.code) ||
      (checkAccountName && checkAccountName?.name !== accountDto.name)
    ) {
      throw new BadRequestException('Account code or name already exists');
    }
    if (accountDto.currencyId) {
      await this.currencyService.findOneById(
        currentUser,
        accountDto.currencyId,
      );
    }

    if (accountDto.parentId) {
      await this.findOneById(currentUser, accountDto.parentId);
    }
    if (accountDto.accountTypeId) {
      const checkAccountType = await this.accountTypeRepository.findOneBy({
        tenantId,
        id: accountDto.accountTypeId,
      });
      if (!checkAccountType) {
        throw new NotFoundException('Account type not found');
      }
    }
  }

  public async createAccount(
    currentUser: CurrentUserDto,
    createAccountDto: CreateAccountDto,
  ) {
    const { tenantId } = currentUser;
    await this.validate(currentUser, createAccountDto);
    return await this.accountRepository.create({
      ...createAccountDto,
      tenantId,
    });
  }

  public async updateAccount(
    currencyUser: CurrentUserDto,
    uuid: string,
    updateAccountDto: UpdateAccountDto,
  ) {
    const { tenantId } = currencyUser;
    const account = await this.accountRepository.findOneBy(
      {
        tenantId,
        uuid,
      },
      { tracking: true },
    );
    if (!account) {
      throw new NotFoundException();
    }
    await this.validate(currencyUser, updateAccountDto);
    Object.assign(account, updateAccountDto);

    return await this.accountRepository.save(account);
  }

  public async getAllAccounts(
    currentUser: CurrentUserDto,
    paginationDto: PaginationDto,
  ) {
    const { tenantId } = currentUser;
    paginationDto.filters.push({
      field: 'tenantId',
      value: tenantId,
    });
    return await this.accountRepository.findAllBy(paginationDto, {
      relations: [{ association: 'children' }],
    });
  }

  async getAllAccountsTypes(currentUser: CurrentUserDto, paginationDto: PaginationDto) {
    const { tenantId } = currentUser;
    paginationDto.filters.push({
      field: 'tenantId',
      value: tenantId,
    });
    return await this.accountTypeRepository.findAllBy(paginationDto);

  }

  async findAccountDetailsByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const account = await this.accountRepository.findOneBy(
      {
        tenantId,
        uuid,
      },
      {
        relations: [
          { association: 'accountType', attributes: ['name', 'localName'] },
          {
            association: 'currency',
            attributes: ['name', 'symbol', 'ISOCode'],
          },
        ],
      },
    );
    if (!account) {
      throw new NotFoundException('Account not found');
    }

    return account;
  }
}
