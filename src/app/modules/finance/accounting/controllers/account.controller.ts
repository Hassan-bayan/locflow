import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { CreateAccountDto, UpdateAccountDto } from '../dtos';
import { AccountService } from '../services';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('accounts')
@Controller('accounts')

export class AccountController {
  constructor(private readonly accountService: AccountService) {}

  @Post()
  public async createAccount(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createAccountDto: CreateAccountDto,
  ) {
    return await this.accountService.createAccount(
      currentUser,
      createAccountDto,
    );
  }

  @Get()
  public async getAllAccounts(
    @GetUser() currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.accountService.getAllAccounts(currentUser, paginationDto);
  }

  @Get('type')
  public async getAllAccountsTypes(
    @GetUser() currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.accountService.getAllAccountsTypes(currentUser, paginationDto);
  }

  @Get(':uuid')
  public async findAccountByUuid(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.accountService.findAccountDetailsByUuid(user, uuid);
  }

  @Put(':uuid')
  public async updateAccountDetails(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateAccountDto: UpdateAccountDto,
  ) {
    return await this.accountService.updateAccount(
      user,
      uuid,
      updateAccountDto,
    );
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.accountService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.accountService.restore(user, uuid);
  }
}
