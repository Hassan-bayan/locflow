import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { FieldRepository } from '../repositories/field.repository';
import { VendorService } from '../vendor.service';
import { VendorRepository } from '../repositories/vendor.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateFieldDto } from '../dtos/create-field.dto';
import { UpdateFieldDto } from '../dtos/update-field.dto';
import { LookupService } from '../../setting/lookup/lookup.service';
import { LookupTypeEnum } from '../../setting/lookup/enums/lookup.enum';

@Injectable()
export class FieldService extends BaseService {
  constructor(
    private readonly fieldRepository: FieldRepository,
    private readonly vendorService: VendorService,
    private readonly vendorRepository: VendorRepository,
    private readonly lookupService: LookupService,
  ) {
    super(fieldRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    fieldDto: UpdateFieldDto,
  ) {
    await this.vendorService.findOneById(currentUser, fieldDto.vendorId);

    if (fieldDto.accountId) {
      await this.lookupService.findLookupBy(
        currentUser,
        fieldDto.accountId,
        LookupTypeEnum.ACCOUNT,
      );
    }
    if (fieldDto.specializationId) {
      await this.lookupService.findLookupBy(
        currentUser,
        fieldDto.specializationId,
        LookupTypeEnum.SPECIALIZATION,
      );
    }
  }

  async findListField(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const vendor = await this.vendorRepository.listVendorField({
      uuid,
      tenantId,
    });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async create(currentUser: CurrentUserDto, createFieldDto: CreateFieldDto) {
    await this.validate(currentUser, createFieldDto);
    return await this.fieldRepository.create(createFieldDto);
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateFieldDto: UpdateFieldDto,
  ) {
    const checkEdu = await this.fieldRepository.findOneBy(
      {
        uuid,
      },
      { tracking: true },
    );

    if (!checkEdu) {
      throw new NotFoundException();
    }

    await this.vendorService.findOneById(currentUser, updateFieldDto.vendorId);

    Object.assign(checkEdu, updateFieldDto);
    return await this.fieldRepository.save(checkEdu);
  }

  async delete(user: CurrentUserDto, uuid: string): Promise<void> {
    const result = await this.fieldRepository.delete({
      uuid,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }
}
