import { VendorPaymentMethodRepository } from './../repositories/vendor-payment-method.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateVendorPaymentMethodDto } from '../dtos/create-vendor-payment-method.dto';
import { VendorService } from '../vendor.service';
import { PaymentMethodService } from '../../finance/payment-method/payment-method.service';
import { UpdateVendorPaymentMethodDto } from '../dtos/update-vendor-payment-method.dto';
import { VendorEntity } from '../entities/vendor.entity';
import { PaymentMethodEntity } from '../../finance/payment-method/entities/payment-method.entity';

@Injectable()
export class VendorPaymentMethodService extends BaseService {
  
  constructor(
    private readonly vendorPaymentMethodRepository: VendorPaymentMethodRepository,
    private readonly vendorService: VendorService,
    private readonly paymentMethodService: PaymentMethodService,
  ) {
    super(vendorPaymentMethodRepository);
  }

  private async validate(
    currentUser: CurrentUserDto,
    vendorPaymentMethdDto: UpdateVendorPaymentMethodDto,
  ) {
    if (vendorPaymentMethdDto.vendorId) {
      await this.vendorService.findOneById(
        currentUser,
        vendorPaymentMethdDto.vendorId,
      );
    }

    if (vendorPaymentMethdDto.paymentMethodId) {
      await this.paymentMethodService.findOneById(
        currentUser,
        vendorPaymentMethdDto.paymentMethodId,
      );
    }
  }

  async listVendorPaymentMethod(currentUser: CurrentUserDto, vendorId: number) {
    const { tenantId } = currentUser;
    const data = await this.vendorPaymentMethodRepository.findAll({
      where: {
        tenantId,
        vendorId,
      },
    });

    return data;
  }

  async findOneByUuId(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;

    const data = await this.vendorPaymentMethodRepository.findOneBy({
      tenantId,
      uuid,
    });

    if (!data) {
      throw new NotFoundException('Vendor With payment method not found');
    }

    return data;
  }

  async create(
    currentUser: CurrentUserDto,
    createVendorPaymentMethodDto: CreateVendorPaymentMethodDto,
  ) {
    const { tenantId } = currentUser;
    await this.validate(currentUser, createVendorPaymentMethodDto);
    return await this.vendorPaymentMethodRepository.create({
      tenantId,
      ...createVendorPaymentMethodDto,
    });
  }

  async update(
    currentUser: CurrentUserDto,
    uuid: string,
    updateVendorPaymentMethodDto: UpdateVendorPaymentMethodDto,
  ) {}

  async findOneByVendorUuId(user: CurrentUserDto, vendorUUID: string) {
    const paymentMethods = await this.vendorPaymentMethodRepository.findAll({
      include: [
        {
          model: VendorEntity,
          as: 'vendor',
          where: { uuid: vendorUUID },
          required: true,
          attributes: ['id', 'uuid']
        },
        {
          model: PaymentMethodEntity,
          as: 'paymentMethod',
        },
      ],
    });
  
    return paymentMethods;
  }
}