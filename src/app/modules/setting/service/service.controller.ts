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
import { ServiceService } from './service.service';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@ApiTags('services')
@Controller('services')
export class ServiceController {
  constructor(private readonly serviceService: ServiceService) {}

  @Post()
  async create(
    @GetUser() user: CurrentUserDto,
    @Body() createServiceDto: CreateServiceDto,
  ) {
    return await this.serviceService.create(user, createServiceDto);
  }

  @Get()
  async findAll(
    @GetUser() user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.serviceService.findAll(user, paginationDto);
  }

  @Get(':id')
  async findOne(@GetUser() user: CurrentUserDto, @Param('id') id: number) {
    return await this.serviceService.findOneById(user, id);
  }

  @Put(':id')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('id') id: string,
    @Body() updateServiceDto: UpdateServiceDto,
  ) {
    return await this.serviceService.update(user, id, updateServiceDto);
  }

  @Delete(':id')
  async delete(@GetUser() user: CurrentUserDto, @Param('id') id: string) {
    await this.serviceService.delete(user, id);
  }

  @Put(':id/restore')
  async restore(@GetUser() user: CurrentUserDto, @Param('id') id: string) {
    const res = await this.serviceService.restore(user, id);
    return res;
  }

  @Delete(':id/force-delete')
  async forceDelete(@GetUser() user: CurrentUserDto, @Param('id') id: string) {
    await this.serviceService.forceDelete(user, id);
  }
}
