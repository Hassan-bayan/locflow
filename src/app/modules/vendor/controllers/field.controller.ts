import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { FieldService } from '../services/field.service';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateFieldDto } from '../dtos/create-field.dto';
import { UpdateFieldDto } from '../dtos/update-field.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('vendors')
@Controller('vendor-field')
export class FieldController {
  constructor(private readonly fieldService: FieldService) { }

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createFieldDto: CreateFieldDto,
  ) {
    return await this.fieldService.create(user, createFieldDto);
  }

  @Get(':uuid')
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.fieldService.findListField(user, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateFieldDto: UpdateFieldDto,
  ) {
    return await this.fieldService.update(user, uuid, updateFieldDto);
  }

  @Delete(':uuid')
  async removeField(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.fieldService.delete(user, uuid);
  }
}
