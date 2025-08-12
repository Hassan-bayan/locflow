import {
  Body,
  Controller,
  Post,
  Put,
  Param,
  Get,
  Delete,
  Query,
} from '@nestjs/common';
import { UserService } from '../services/user.service';
import { CreateUserDto } from '../dtos/create-user.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { UpdateUserDto } from '../dtos/update-user.dto';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AssignRoleDto } from '../dtos/assign-role.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiBearerAuth()
@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll(
    @GetUser() user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.userService.findAllUsers(user, paginationDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.userService.findOneUserByUUID(user, uuid);
  }

  @Get(':userId/roles')
  async findUserPermissions(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('userId') userId: number,
  ) {
    return await this.userService.getUserRolesAndPermissions(user, userId);
  }

  @ApiCreatedResponse({
    description: 'Created successfully.',
  })
  @ApiBadRequestResponse({ description: 'Bad Request.' })
  @ApiOperation({ summary: 'Create user' })
  @ApiBody({ type: CreateUserDto, description: 'User Information' })
  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createUserDto: CreateUserDto,
  ) {
    const newUser = await this.userService.createUser(user, createUserDto);
    return newUser;
  }

  @Put(':uuid')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return await this.userService.updateUser(user, uuid, updateUserDto);
  }

  @Post(':id/assign-role')
  async assignRole(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: number,
    @Body() assignRoleDto: AssignRoleDto,
  ) {
    return await this.userService.assignPermissionsToUser(
      user,
      id,
      assignRoleDto,
    );
  }

  @Delete(':uuid')
  async remove(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.userService.delete(user, uuid);
  }
}

// try