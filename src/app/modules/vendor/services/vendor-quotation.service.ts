import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { VendorQuotationEntity } from '../entities/vendor-quotation.entity';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';
import { LookupEntity } from '../../setting/lookup/entities/lookup.entity';

@Injectable()
export class VendorQuotationService {
  [x: string]: any;
  getQuataionsForVendor(vendorId: number) {
    throw new Error('Method not implemented.');
  }
  constructor(
    @InjectModel(VendorQuotationEntity)
    private quotationModel: typeof VendorQuotationEntity,
  ) {}

  async createQuotation(vendorId: number, data: CreateVendorQuotationDto): Promise<VendorQuotationEntity> {
    // Convert tools (IDs) into LookupEntity[]
    const lookupTools = data.tools
      ? await LookupEntity.findAll({ where: { id: data.tools } })
      : [];

    const quotation = await this.quotationModel.create({
      vendorId,
      email: data.email,
      study: data.study,
      quotationStartDate: data.quotationStartDate,
      quotationEndDate: data.quotationEndDate,
      quotationStatus: data.quotationStatus,
    });

    // Associate tools with the quotation
    await quotation.$set('tools', lookupTools);

    return quotation;
  }
}
