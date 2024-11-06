import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { ClientService } from '../services/client.service';
import { CreateClientDto } from '../dto/create-client.dto';
import { UpdateClientDto } from '../dto/update-client.dto';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { UpdateClientSettingDto } from '../dto/update-client-setting.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiTags('clients')
@Controller('clients')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createClientDto: CreateClientDto,
  ) {
    return await this.clientService.create(user, createClientDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.clientService.findAll(user, paginationDto);
  }

  @Get(':clientId/contacts')
  async findAllClientContacts(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('clientId') clientId: number,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.clientService.listClientContact(
      user,
      clientId,
      paginationDto,
    );
  }

  @Get(':clientUuid/persons')
  async getClientPerson(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('clientUuid') clientUuid: string,
  ) {
    return await this.clientService.clientPerson(user, clientUuid);
  }

  @Get(':uuid')
  async findOneDetails(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.clientService.findOneDetails(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    return await this.clientService.update(user, uuid, updateClientDto);
  }

  @Put(':uuid/setting')
  async updateSetting(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateClientSettingDto: UpdateClientSettingDto,
  ) {
    return await this.clientService.updateClientSetting(
      user,
      uuid,
      updateClientSettingDto,
    );
  }

  @Delete(':uuid')
  async remove(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.clientService.delete(user, uuid);
  }
}
