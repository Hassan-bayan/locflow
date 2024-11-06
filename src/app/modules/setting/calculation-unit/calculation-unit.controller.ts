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
import { CreateCalculationUnitDto } from './dto/create-calculation-unit.dto';
import { CalculationUnitService } from './calculation-unit.service';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiTags('calculation-unit')
@Controller('calculation-unit')
export class CalculationUnitController {
  constructor(
    private readonly calculationUnitService: CalculationUnitService,
  ) {}

  @ApiCreatedResponse({
    description: 'Created successfully.',
  })
  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Create Entity' })
  @ApiBody({
    type: CreateCalculationUnitDto,
    description: 'Entity Information',
  })
  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createCalculationUnitDto: CreateCalculationUnitDto,
  ) {
    return await this.calculationUnitService.create(
      currentUser,
      createCalculationUnitDto,
    );
  }

  @ApiOperation({ summary: 'Get List Entities' })
  @ApiOkResponse({ description: 'Success.' })
  @Get()
  async findAll(
    @GetUser() currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.calculationUnitService.findAll(
      currentUser,
      paginationDto,
    );
  }

  @ApiOperation({ summary: 'Get Entity by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @Get(':id')
  async findOne(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: number,
  ) {
    return await this.calculationUnitService.findOneById(currentUser, id);
  }

  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Update Entity' })
  @ApiParam({ name: 'id', type: 'number', description: 'Entity ID' })
  @ApiOkResponse({ description: 'Updated successfully.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @ApiBody({
    type: CreateCalculationUnitDto,
    description: 'Entity Information',
  })
  @Put(':id')
  async update(
    @GetUser() currentUser: CurrentUserDto,
    @Param('id') id: number,
    @Body() createCalculationUnitDto: CreateCalculationUnitDto,
  ) {
    return await this.calculationUnitService.update(
      currentUser,
      id,
      createCalculationUnitDto,
    );
  }

  @ApiOperation({ summary: 'Delete Entity by ID' })
  @ApiParam({ name: 'uuid', type: 'number', description: 'Entity uuid' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @Delete(':uuid')
  async delete(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.calculationUnitService.delete(currentUser, uuid);
  }

  @ApiOperation({ summary: 'Restore Entity by ID' })
  @ApiParam({ name: 'uuid', type: 'string', description: 'Entity uuid' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @Put(':uuid/restore')
  async restore(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    const res = await this.calculationUnitService.restore(currentUser, uuid);
    return res;
  }

  @ApiOperation({ summary: 'Force Delete Entity by ID' })
  @ApiParam({ name: 'uuid', type: 'string', description: 'Entity uuid' })
  @ApiOkResponse({ description: 'Success.' })
  @ApiNotFoundResponse({ description: 'Not found.' })
  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.calculationUnitService.forceDelete(currentUser, uuid);
  }
}
