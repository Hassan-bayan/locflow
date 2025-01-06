import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreatePaymentMethodDto } from './dto/create-payment-method.dto';
import { UpdatePaymentMethodDto } from './dto/update-payment-method.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { PaymentMethodRepository } from './repositories/payment-method.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@Injectable()
export class PaymentMethodService extends BaseService {
  constructor(
    private readonly paymentMethodRepository: PaymentMethodRepository,
  ) {
    super(paymentMethodRepository);
  }

  async create(
    currentUserDto: CurrentUserDto,
    createPaymentMethodDto: CreatePaymentMethodDto,
  ) {
    const { tenantId } = currentUserDto;

    const checkName = await this.paymentMethodRepository.findOneBy({
      tenantId,
      name: createPaymentMethodDto.name,
    });

    if (checkName) {
      throw new BadRequestException('Name already exists');
    }

    return await this.paymentMethodRepository.create({
      tenantId,
      ...createPaymentMethodDto,
    });
  }

  async findOneByUuid(currentUserDto: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUserDto;
    const data = await this.paymentMethodRepository.findOneBy({
      tenantId,
      uuid,
    });

    if (!data) {
      throw new NotFoundException('Payment method not found');
    }
    return data;
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updatePaymentMethodDto: UpdatePaymentMethodDto,
  ) {
    const { tenantId } = currentUser;
    const data = await this.paymentMethodRepository.findOneBy(
      {
        tenantId,
        uuid,
      },
      { tracking: true },
    );
    if (!data) {
      throw new NotFoundException('Payment method not found');
    }

    Object.assign(data, updatePaymentMethodDto);
    return await this.paymentMethodRepository.save(data);
  }
}
