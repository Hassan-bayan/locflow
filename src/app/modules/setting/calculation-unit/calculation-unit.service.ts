import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CalculationUnitRepository } from './calculation-unit.repository';
import { CreateCalculationUnitDto } from './dto/create-calculation-unit.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class CalculationUnitService extends BaseService {
  constructor(
    private readonly calculationUnitRepository: CalculationUnitRepository,
  ) {
    super(calculationUnitRepository);
  }

  async create(
    currentUser: CurrentUserDto,
    createCalculationUnitDto: CreateCalculationUnitDto,
  ) {
    const { tenantId } = currentUser;
    const checkIfExsits = await this.calculationUnitRepository.findOneBy({
      name: createCalculationUnitDto.name,
      tenantId,
    });
    if (checkIfExsits) {
      throw new BadRequestException(`Name already exists.`);
    }
    return await this.calculationUnitRepository.create({
      ...createCalculationUnitDto,
      // tenantId,
    });
  }

  async findOneByName(currentUser: CurrentUserDto, name: string) {
    const { tenantId } = currentUser;
    const calcUnit = await this.calculationUnitRepository.findOneBy({
      name,
      tenantId,
    });
    if (!calcUnit) {
      throw new NotFoundException('Calc unit not found');
    }

    return calcUnit;
  }

  async update(
    currentUser: CurrentUserDto,
    id: number,
    createCalculationUnitDto: CreateCalculationUnitDto,
  ) {
    const { tenantId } = currentUser;
    const data = await this.calculationUnitRepository.findOneBy(
      { id, tenantId },
      { tracking: true },
    );
    if (!data) {
      throw new NotFoundException();
    }
    Object.assign(data, createCalculationUnitDto);
    return await this.calculationUnitRepository.save(data);
  }
}
