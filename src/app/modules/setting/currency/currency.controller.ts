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
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CurrencyService } from './currency.service';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { CreateCurrencyExchangeHistoryDto } from './dto/create-currency-exchange-history.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiTags('currencies')
@Controller('currencies')
export class CurrencyController {
  constructor(private readonly currencyService: CurrencyService) {}

  @Post()
  @ApiCreatedResponse({
    description: 'Created successfully.',
  })
  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Create Entity' })
  @ApiBody({ type: CreateCurrencyDto, description: 'Entity Information' })
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createCurrencyDto: CreateCurrencyDto,
  ) {
    return await this.currencyService.create(user, createCurrencyDto);
  }

  @Get('dropdown')
  async listDropDown(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.currencyService.getListDropDown(user, paginationDto);
  }

  @Post(':id/exchane-history')
  @ApiCreatedResponse({
    description: 'Created successfully.',
  })
  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Create Exchange history' })
  @ApiBody({
    type: CreateCurrencyExchangeHistoryDto,
    description: 'Entity Information',
  })
  async createExchangeHistory(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
    @Body() createCurrencyExchangeHistoryDto: CreateCurrencyExchangeHistoryDto,
  ) {
    return await this.currencyService.createExchangeHistory(
      user,
      id,
      createCurrencyExchangeHistoryDto,
    );
  }

  @Get()
  @ApiOperation({ summary: 'Get List Entities' })
  @ApiOkResponse({ description: 'Success.' })
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.currencyService.findAll(user, paginationDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get Entity by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
  ) {
    return await this.currencyService.findOneById(user, id);
  }

  @Put(':id')
  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Update Entity' })
  @ApiParam({ name: 'id', type: 'number', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Updated successfully.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @ApiBody({ type: CreateCurrencyDto, description: 'Entity Information' })
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
    @Body() createCurrencyDto: CreateCurrencyDto,
  ) {
    return await this.currencyService.update(user, id, createCurrencyDto);
  }

  @Put(':currencyId/exchane-history/:id')
  @ApiOperation({ summary: 'Update Exchange history by ID' })
  @ApiParam({ name: 'currencyId', type: 'number', description: 'Currency ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Exchange History ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @ApiBody({
    type: CreateCurrencyExchangeHistoryDto,
    description: 'Entity Information',
  })
  async updateExchangeHistory(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('currencyId') currencyId: number,
    @Param('id') id: number,
    @Body() createCurrencyExchangeHistoryDto: CreateCurrencyExchangeHistoryDto,
  ) {
    return await this.currencyService.updateExchangeHistory(
      user,
      currencyId,
      id,
      createCurrencyExchangeHistoryDto,
    );
  }

  @Delete(':currencyId/exchane-history/:id')
  @ApiOperation({ summary: 'Delete Exchange history by ID' })
  @ApiParam({ name: 'currencyId', type: 'number', description: 'Currency ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Exchange History ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  async deleteExchangeHistory(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('currencyId') currencyId: number,
    @Param('id') id: number,
  ) {
    await this.currencyService.deleteExchangeHistory(user, currencyId, id);
  }

  @Delete(':uuid')
  @ApiOperation({ summary: 'Delete Entity by uuid' })
  @ApiParam({ name: 'uuid', type: 'string', description: 'Entity uuid' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  async delete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.currencyService.delete(user, uuid);
  }

  @Put(':uuid/restore')
  @ApiOperation({ summary: 'Restore Entity by uuid' })
  @ApiParam({ name: 'uuid', type: 'string', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  async restore(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.currencyService.restore(user, uuid);
    return res;
  }

  @Delete(':uuid/force-delete')
  @ApiOperation({ summary: 'Force Delete Entity by ID' })
  @ApiParam({ name: 'uuid', type: 'string', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  async forceDelete(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.currencyService.forceDelete(user, uuid);
  }
}
