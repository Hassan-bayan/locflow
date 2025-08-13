import { BadRequestException, Injectable } from '@nestjs/common';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { PurchaseOrderRepository } from './repositories/payment-method.repository';

@Injectable()
export class PurchaseOrderService extends BaseService {
  constructor(
    private readonly purchaseOrderRepository: PurchaseOrderRepository,
  ) {
    super(purchaseOrderRepository);
  }

  async create(user: CurrentUserDto, createPurchaseOrderDto: CreatePurchaseOrderDto) {
    const { tenantId } = user;

    const checkIfExists = await this.purchaseOrderRepository.findOneBy({
      tenantId,
      code: createPurchaseOrderDto.code,
    });

    if (checkIfExists) {
      throw new BadRequestException(`This code already exist.`);
    }

    const po = await this.purchaseOrderRepository.create({
      ...createPurchaseOrderDto,
      tenantId,
    });

    return po;
  }


  // findAll() {
  //   return `This action returns all purchaseOrder`;
  // }

  findOne(uuid: string) {
    return `This action returns a #${uuid} purchaseOrder`;
  }

  update(uuid: string, updatePurchaseOrderDto: UpdatePurchaseOrderDto) {
    return `This action updates a #${uuid} purchaseOrder`;
  }

  remove(uuid: string) {
    return `This action removes a #${uuid} purchaseOrder`;
  }
}
