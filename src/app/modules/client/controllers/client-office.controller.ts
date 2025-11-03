import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from '../../../../app/shared/dtos/pagination.dto';
import { GetUser } from '../../../../app/shared/decorators/user.decorator';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { ClientOfficeService } from '../services/client-office.service';
import { CreateClientOfficeDto } from '../dto/create-client-office.dto';
import { UpdateClientOfficeDto } from '../dto/update-client-office.dto';

@ApiBearerAuth()
@ApiTags('client-offices')
@Controller('client-offices')
export class ClientOfficeController {
  constructor(private readonly clientOfficeService: ClientOfficeService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createClientOfficeDto: CreateClientOfficeDto,
  ) {
    return await this.clientOfficeService.create(user, createClientOfficeDto);
  }

  @Get()
  async findAllClientOffices(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.clientOfficeService.findAllClientOffices(user, paginationDto);
  }

  @Get('/client/:clientId')
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('clientId') clientId: number,
  ) {
    return await this.clientOfficeService.findAllClientOfficeByClientId(
      user,
      clientId,
    );
  }

  @Get(':officeUUID/price-list')
  async getListPriceList(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('officeUUID') officeUUID: string,
  ) {
    return await this.clientOfficeService.getListPriceList(user, officeUUID);
  }

  @Get(':uuid')
  async findOneByUuid(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.clientOfficeService.findOneByUUid(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateClientOfficeDto: UpdateClientOfficeDto,
  ) {
    return await this.clientOfficeService.update(
      user,
      uuid,
      updateClientOfficeDto,
    );
  }

  @Delete(':uuid')
  async remove(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.clientOfficeService.delete(user, uuid);
  }
  
  @Get(':uuid/jobsList')
  async getClientPerson(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.clientOfficeService.clientOfficeJobs(user, uuid);
  }
}
