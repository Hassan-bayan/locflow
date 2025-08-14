import { BadRequestException, Injectable } from '@nestjs/common';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { BaseService } from '../../../../app/shared/classes/base-service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { PurchaseOrderRepository } from './repositories/payment-method.repository';
import { InjectModel } from '@nestjs/sequelize';
import { PurchaseOrderJobEntity } from './entities/purchase-order-job.entity';
import { Sequelize } from 'sequelize-typescript';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { JobEntity } from '../../project/entities/job.entity';

@Injectable()
export class PurchaseOrderService extends BaseService {
  constructor(
    private readonly purchaseOrderRepository: PurchaseOrderRepository,
    @InjectModel(PurchaseOrderJobEntity)
    private readonly purchaseOrderJobModel: typeof PurchaseOrderJobEntity,
    private readonly sequelize: Sequelize, // Inject Sequelize instance

  ) {
    super(purchaseOrderRepository);
  }

  async findAllPos(user: CurrentUserDto, paginationDto: PaginationDto) {
    const { limit, page } = paginationDto;
    const offset = (page - 1) * limit;

    const { rows, count } = await this.purchaseOrderRepository.findAndCountAll({
      limit,
      offset,
      where: {
        tenantId: user.tenantId,
      },
      include: [
        {
          model: JobEntity,
          as: 'jobs',
          through: { attributes: [] }
        },
      ],
    });

    return {
      data: rows,
      total: count,
      page,
      pageCount: Math.ceil(count / limit),
    };
  }


  async create(
    user: CurrentUserDto,
    createPurchaseOrderDto: CreatePurchaseOrderDto,
  ) {
    const { tenantId } = user;

    // Use Sequelize transaction
    const transaction = await this.sequelize.transaction();

    try {
      // 1️⃣ Check for duplicate code
      const checkIfExists = await this.purchaseOrderRepository.findOneBy(
        { tenantId, code: createPurchaseOrderDto.code },
        // { transaction },
      );

      if (checkIfExists) {
        throw new BadRequestException(`This code already exists.`);
      }

      // 2️⃣ Create Purchase Order
      const po = await this.purchaseOrderRepository.create(
        { ...createPurchaseOrderDto, tenantId },
        { transaction },
      );

      // 3️⃣ Create Purchase Order Job link
      if (createPurchaseOrderDto.jobId) {
        await this.purchaseOrderJobModel.create(
          {
            purchaseOrderId: po.id,
            jobId: createPurchaseOrderDto.jobId,
          },
          { transaction },
        );
      }

      // 4️⃣ Commit transaction
      await transaction.commit();

      return po;
    } catch (error) {
      // Rollback transaction if anything fails
      await transaction.rollback();
      throw error;
    }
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
