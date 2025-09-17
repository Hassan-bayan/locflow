import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateVendorDto } from './dtos/create-vendor.dto';
import { UpdateVendorDto } from './dtos/update-vendor.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { VendorRepository } from './repositories/vendor.repository';
import { Sequelize } from 'sequelize-typescript';

import { UserRepository } from '../user/repositories/user.repository';
import { UserEntity } from '../user/entities/user.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { ContactTypeEnum } from '../setting/contact/enums/contact-type.enum';
import { ContactRepository } from '../setting/contact/contact.repository';
import { BaseService } from 'src/app/shared/classes/base-service';
import { CustomFieldValueEntity } from '../setting/custom-fields/entities/custom-field-value.entity';
import { CustomFieldsService } from '../setting/custom-fields/custom-fields.service';
import { CustomFieldsValueRepository } from '../setting/custom-fields/repositories/custom-fields-values.repository';
import { CustomFieldEntity } from 'src/app/shared/entities/customFields.entity';

@Injectable()
export class VendorService extends BaseService {
  constructor(
    private readonly vendorRepository: VendorRepository,
    private readonly contactRepository: ContactRepository,
    private readonly userRepository: UserRepository,
    private readonly sequelize: Sequelize,
    private readonly customFieldsService: CustomFieldsService,
    private readonly customFieldValueRepository: CustomFieldsValueRepository,
  ) {
    super(vendorRepository);
  }

  async create(currentUser: CurrentUserDto, createVendorDto: CreateVendorDto) {
    return this.sequelize.transaction(async () => {
      const newUser = new UserEntity();
      Object.assign(newUser, createVendorDto);
      const { id } = await this.userRepository.create({
        // tenantId,
        ...newUser.get({ plain: true }),
      });
      const vendor = await this.vendorRepository.create({
        ...createVendorDto,
        bankDetails: createVendorDto.bankDetails,
        // tenantId,
        // userId: id,
        // createdById: userId,
      });
      if (createVendorDto.customFieldValues?.length) {
        await this.customFieldsService.createCustomField({
          customFieldValues: createVendorDto.customFieldValues,
          entityId: vendor.id,
          model: CustomFieldValueEntity,
        });
      }

      return vendor;
    });
  }

  async findAll(currentUser: CurrentUserDto, paginationDto: PaginationDto) {
    // const { tenantId } = currentUser;
    // paginationDto.filters.push({ field: 'tenantId', value: tenantId });
    const extendPaginationDto = {
      relations: [
        {
          association: 'country',
          attributes: ['id', 'name'],
        },
      ],
    };
    const vendors = await this.vendorRepository.findAllBy(
      paginationDto,
      extendPaginationDto,
    );
    return vendors;
  }

  async findOne(currentUser: CurrentUserDto, id: number) {
    // const { tenantId } = currentUser;
    const queryOption = {
      relations: [
        {
          association: 'country',
          attributes: ['id', 'name'],
        },
      ],
    };
    const vendor = await this.vendorRepository.findOneBy(
      {
        id,
        // tenantId,
      },
      queryOption,
    );

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }
    return vendor;
  }

  async findOneByUuId(currentUser: CurrentUserDto, uuid: string) {
    // const { tenantId } = currentUser;
    const queryOption = {
      relations: [
        {
          association: 'country',
          attributes: ['id', 'name'],
        },
      ],
    };
    const vendor = await this.vendorRepository.findOneBy(
      {
        uuid,
        // tenantId,
      },
      queryOption,
    );

    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }
    return vendor;
  }

  async findVendorByUuId(currentUser: CurrentUserDto, uuid: string) {
    // const { tenantId } = currentUser;
    const vendor = await this.vendorRepository.vendorDetails({
      uuid,
      // tenantId,
    });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }
    return vendor;
  }

  async listVendorContact(
    currentUser: CurrentUserDto,
    vendorId: number,
    paginationDto: PaginationDto,
  ) {
    // const { tenantId } = currentUser;
    paginationDto.filters.push(
      // { field: 'tenantId', value: tenantId },
      { field: 'contactId', value: vendorId },
      { field: 'contactType', value: ContactTypeEnum.VENDOR },
    );

    const contacts = await this.contactRepository.findAllBy(paginationDto);

    return contacts;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateVendorDto: UpdateVendorDto,
  ) {
    return await this.sequelize.transaction(async (transaction) => {
      const { tenantId, userId } = currentUser;
      const vendor = await this.vendorRepository.findOneBy(
        { uuid },
        { tracking: true },
      );

      if (!vendor) {
        throw new NotFoundException('Vendor not found');
      }

      const user = await this.userRepository.findOneBy(
        {
          id: vendor.userId,
        },
        { tracking: true },
      );
      Object.assign(user, updateVendorDto);
      await user.save({ transaction });

      if (
        updateVendorDto.customFieldValues &&
        updateVendorDto.customFieldValues.length > 0
      ) {
        const customFieldUpdatePromises = updateVendorDto.customFieldValues.map(
          async (customField) => {
            const customFieldValue = await CustomFieldValueEntity.findOne({
              where: { id: customField.id },
              include: [
                {
                  model: CustomFieldEntity,
                  as: 'customField',
                  required: true,
                },
              ],
            });

            if (!customFieldValue) {
              throw new NotFoundException(
                `Custom field value not found for ID ${customField.id}`,
              );
            }

            if (customFieldValue.customField.modelName !== 'Vendor') {
              throw new ForbiddenException(
                `Custom field is not associated with 'Vendor' model`,
              );
            }

            customFieldValue.attrValue = customField.attrValue;
            return this.customFieldValueRepository.save(customFieldValue);
          },
        );

        await Promise.all(customFieldUpdatePromises);
      }

      Object.assign(vendor, updateVendorDto, {
        updatedById: userId,
        bankDetails: updateVendorDto.bankDetails,
      });
      await vendor.save({ transaction });

      return vendor;
    });
  }

  async getListPriceList(currentUser: CurrentUserDto, uuid: string) {
    // const { tenantId } = currentUser;

    const data = await this.vendorRepository.getVendorPriceList({
      // tenantId,
      uuid,
    });

    if (!data) {
      throw new NotFoundException('Vendor not found');
    }

    return data;
  }

  async getPositions(currentUser: CurrentUserDto) {
    // const { tenantId } = currentUser;

    const positions = await this.vendorRepository.getPositions();

    return positions;
  }
}
