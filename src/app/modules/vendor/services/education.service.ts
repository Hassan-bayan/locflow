import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { EducationRepository } from '../repositories/education.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateEducationDto } from '../dtos/create-education.dto';
import { VendorService } from '../vendor.service';
import { UpdateEducationDto } from '../dtos/update-education.dto';
import { VendorRepository } from '../repositories/vendor.repository';

@Injectable()
export class EducationService extends BaseService {
  constructor(
    private readonly educationRepository: EducationRepository,
    private readonly vendorService: VendorService,
    private readonly vendorRepository: VendorRepository,
  ) {
    super(educationRepository);
  }

  async findListEdu(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const vendor = await this.vendorRepository.listVendorEdu({
      uuid,
      tenantId,
    });
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }

    return vendor;
  }

  async create(
    currentUser: CurrentUserDto,
    createEducationDto: CreateEducationDto,
  ) {
    await this.vendorService.findOneById(
      currentUser,
      createEducationDto.vendorId,
    );

    return await this.educationRepository.create(createEducationDto);
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateEducationDto: UpdateEducationDto,
  ) {
    const checkEdu = await this.educationRepository.findOneBy(
      {
        uuid,
      },
      { tracking: true },
    );

    if (!checkEdu) {
      throw new NotFoundException();
    }

    await this.vendorService.findOneById(
      currentUser,
      updateEducationDto.vendorId,
    );

    Object.assign(checkEdu, updateEducationDto);
    return await this.educationRepository.save(checkEdu);
  }

  async delete(user: CurrentUserDto, uuid: string): Promise<void> {
    const result = await this.educationRepository.delete({
      uuid,
    });

    if (!result) {
      throw new NotFoundException();
    }
  }
}
