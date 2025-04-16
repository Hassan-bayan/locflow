import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QuotationEnum, VendorQuotationEntity } from '../entities/vendor-quotation.entity';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Injectable()
export class VendorQuotationService {
  constructor(
    @InjectModel(VendorQuotationEntity)
    private quotationModel: typeof VendorQuotationEntity,
  ) {}

  async createQuotation(data: CreateVendorQuotationDto): Promise<VendorQuotationEntity> {
    return await this.quotationModel.create({
      ...data,
      status: data.status || QuotationEnum.PENDING,
    });
  }

  async findAll(paginationDto: PaginationDto) {
    const page = paginationDto.page || 1;
    const limit = paginationDto.limit || 10;
    const offset = (page - 1) * limit;
  
    const { rows, count } = await this.quotationModel.findAndCountAll({
      attributes: [
        'id',
        'uuid',
        'createdAt',
        'updatedAt',
        'name',
        'email',
        'country',
        'currency',
        'sourceLanguage',
        'targetLanguage',
        'status',
      ],
      offset,
      limit,
    });
  
    return {
      data: rows,
      totalCount: count,
      totalPage: Math.ceil(count / limit),
    };
  }
  
  async deleteQuotation(quotationId: number): Promise<void> {
    const quotation = await this.quotationModel.findByPk(quotationId);
    if (!quotation) throw new NotFoundException('Quotation not found');
    await quotation.destroy();
  }
}
