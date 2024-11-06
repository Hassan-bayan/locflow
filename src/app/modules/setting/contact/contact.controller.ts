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
import { ContactService } from './contact.service';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { ContactPaginationDto } from './dto/contact-pagination.dto';

@Controller('contacts')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  async create(
    @GetUser('tenantId') user: CurrentUserDto,
    @Body() createContactDto: CreateContactDto,
  ) {
    return await this.contactService.create(user, createContactDto);
  }

  @Get()
  async findAll(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Query() paginationDto: ContactPaginationDto,
  ) {
    return await this.contactService.findAll(currentUser, paginationDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.contactService.findOneByUuid(user, uuid);
  }

  @Put(':id')
  async update(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') id: string,
    @Body() updateContactDto: UpdateContactDto,
  ) {
    return await this.contactService.update(user, id, updateContactDto);
  }

  @Delete(':id')
  async remove(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('id') uuid: string,
  ) {
    return await this.contactService.delete(user, uuid);
  }
}
