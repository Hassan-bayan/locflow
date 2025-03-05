import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { VendorQuotationEntity } from '../entities/vendor-quotation.entity';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';

@Injectable()
export class VendorQuotationService {
  
  
  constructor(
    @InjectModel(VendorQuotationEntity)
    private quotationModel: typeof VendorQuotationEntity,
  ) {}

  async createQuotation( data: CreateVendorQuotationDto) {
    // make the creation logic
  }

  async getAllQuotations(): Promise<VendorQuotationEntity[]> {
    return this.quotationModel.findAll();
  }

  deleteQuotation(quotationId: number) {
    // make the delete logic
  }
  
}
