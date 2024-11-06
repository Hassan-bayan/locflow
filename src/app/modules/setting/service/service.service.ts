import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { ServiceRepository } from './service.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class ServiceService extends BaseService {
  constructor(private readonly serviceRepository: ServiceRepository) {
    super(serviceRepository);
  }

  async create(
    currentUser: CurrentUserDto,
    createServiceDto: CreateServiceDto,
  ) {
    const { tenantId } = currentUser;
    const checkIfExsits = await this.serviceRepository.findOneBy({
      name: createServiceDto.name,
      tenantId,
    });
    if (checkIfExsits) {
      throw new BadRequestException(`Name already exists.`);
    }
    return await this.serviceRepository.create({
      ...createServiceDto,
      tenantId,
    });
  }

  async findByName(currentUser: CurrentUserDto, name: string) {
    const { tenantId } = currentUser;
    const data = await this.serviceRepository.findOneBy({ name, tenantId });

    if (!data) {
      throw new NotFoundException('Service not found');
    }

    return data;
  }

  async update(
    user: CurrentUserDto,
    uuid: string,
    updateServiceDto: UpdateServiceDto,
  ) {
    const { tenantId } = user;
    const lookup = await this.serviceRepository.findOneBy(
      { uuid },
      { tracking: true },
    );

    if (!lookup || lookup.tenantId !== tenantId) {
      throw new NotFoundException('Service not found');
    }
    Object.assign(lookup, updateServiceDto);
    return await this.serviceRepository.save(lookup);
  }
}
