import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CreateRoleDto } from '../dtos/create-role.dto';
import { RoleService } from '../services/role.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
// import { RoleGuard } from 'src/app/shared/guards/role.guard';
// import { Roles } from 'src/app/shared/decorators/role.decorator';
import { ApiTags } from '@nestjs/swagger';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiTags('roles')
@Controller('roles')
// @UseGuards(RoleGuard)
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get()
  // @Roles(['role-create', 'role-update'])
  async findAll(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    const roles = await this.roleService.findAll(user, paginationDto);

    return roles;
  }

  @Get(':id')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
  ) {
    const role = await this.roleService.findRoleByUuid(user, id);
    return role;
  }

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createRoleDto: CreateRoleDto,
  ) {
    const newRole = await this.roleService.createRole(user, createRoleDto);

    return newRole;
  }

  @Put(':id')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
    @Body() createRoleDto: CreateRoleDto,
  ) {
    const role = await this.roleService.updateRole(user, id, createRoleDto);
    return role;
  }

  // @Delete(':id')
  // async remove(
  //   @GetUser('tenantId') user: CurrentUserDto,
  //   @Param('id') id: string,
  // ) {
  //   await this.roleService.delete(user, id);
  // }
}
