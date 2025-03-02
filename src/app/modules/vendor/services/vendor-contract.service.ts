import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { VendorContractEntity } from '../entities/vendor-contract.entity';
import { CreateVendorContractDto } from '../dtos/vendor-contract.dto';

@Injectable()
export class VendorContractService {
  constructor(
    @InjectModel(VendorContractEntity)
    private contractModel: typeof VendorContractEntity,
  ) {}

  async createContract(vendorId: number, data: CreateVendorContractDto): Promise<VendorContractEntity> {
    return this.contractModel.create({ vendorId, ...data });
  }

  async getContractsForVendor(vendorId: number): Promise<VendorContractEntity[]> {
    return this.contractModel.findAll({ where: { vendorId } });
  }

  async updateContract(contractId: number, data: Partial<CreateVendorContractDto>): Promise<[number, VendorContractEntity[]]> {
    return this.contractModel.update(data, { where: { id: contractId }, returning: true });
  }

  async deleteContract(contractId: number): Promise<number> {
    return this.contractModel.destroy({ where: { id: contractId } });
  }
}
