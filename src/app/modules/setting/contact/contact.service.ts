import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { ContactRepository } from './contact.repository';
import { ClientService } from '../../client/services/client.service';
import { ContactTypeEnum } from './enums/contact-type.enum';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { ContactPaginationDto } from './dto/contact-pagination.dto';
import { VendorService } from '../../vendor/vendor.service';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class ContactService extends BaseService {
  constructor(
    private readonly contactRepository: ContactRepository,
    private readonly vendorService: VendorService,
    private readonly clientService: ClientService,
  ) {
    super(contactRepository);
  }

  async findAll(
    currentUser: CurrentUserDto,
    paginationDto: ContactPaginationDto,
  ) {
    const { tenantId } = currentUser;
    paginationDto.filters.push(
      { field: 'tenantId', value: tenantId },
      { field: 'contactType', value: paginationDto.contactType },
    );
    const contacts = await this.contactRepository.findAllBy(paginationDto);

    return contacts;
  }

  async create(
    currentUser: CurrentUserDto,
    createContactDto: CreateContactDto,
  ) {
    const { tenantId } = currentUser;
    const checkNameIfExsists = await this.contactRepository.findOneBy({
      name: createContactDto.name,
      tenantId,
      contactType: createContactDto.contactType,
    });

    const checkEmailIfExsists = await this.contactRepository.findOneBy({
      name: createContactDto.email,
      tenantId,
      contactType: createContactDto.contactType,
    });

    if (checkEmailIfExsists || checkNameIfExsists) {
      throw new BadRequestException('Email or Contact Name already exsists');
    }

    if (createContactDto.contactType === ContactTypeEnum.CLIENT) {
      await this.clientService.findOneById(
        currentUser,
        createContactDto.contactId,
      );
    } else {
      await this.vendorService.findOne(currentUser, createContactDto.contactId);
    }

    return await this.contactRepository.create({
      ...createContactDto,
      tenantId,
    });
  }

  async findOneByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const contact = await this.contactRepository.findOneBy({
      uuid,
      tenantId,
    });
    if (contact) {
      throw new NotFoundException('Contact Not Found');
    }

    return contact;
  }

  async update(
    currentUser: CurrentUserDto,
    id: string,
    updateContactDto: UpdateContactDto,
  ) {
    const contact = await this.contactRepository.findOneBy(
      { id },
      { tracking: true },
    );
    if (!contact) {
      throw new NotFoundException('Contact not found');
    }
    Object.assign(contact, updateContactDto);
    return await this.contactRepository.save(contact);
  }
}
