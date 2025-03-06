import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { QuotationEnum, VendorQuotationEntity } from '../entities/vendor-quotation.entity';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';

@Injectable()
export class VendorQuotationService {
  getQuotationsForVendor(vendorId: number) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectModel(VendorQuotationEntity)
    private quotationModel: typeof VendorQuotationEntity,
  ) {}

  async createQuotation(data: CreateVendorQuotationDto): Promise<VendorQuotationEntity> {
    return await this.quotationModel.create({
      ...data,
      status: data.status || QuotationEnum.PENDING, // ✅ Convert string to enum
    });
  }
  

  async getAllQuotations(): Promise<VendorQuotationEntity[]> {
    return this.quotationModel.findAll();
  }

 

  async deleteQuotation(quotationId: number): Promise<void> {
    const quotation = await this.quotationModel.findByPk(quotationId);
    if (!quotation) throw new NotFoundException('Quotation not found');
    await quotation.destroy();
  }
}
