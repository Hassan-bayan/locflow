import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { VendorContractService } from '../services/vendor-contract.service';
import { CreateVendorContractDto } from '../dtos/vendor-contract.dto';
import { ApiTags } from '@nestjs/swagger';
@ApiTags("vendor")
@Controller('vendor-contracts')
export class VendorContractController {
  constructor(private readonly contractService: VendorContractService) {}

  @Post()
  createContract(@Param('vendorId') vendorId: number, @Body() contractDto: CreateVendorContractDto) {
    return this.contractService.createContract(vendorId, contractDto);
  }

  @Get()
  getContracts(@Param('vendorId') vendorId: number) {
    return this.contractService.getContractsForVendor(vendorId);
  }

  @Put(':contractId')
  updateContract(@Param('contractId') contractId: number, @Body() contractDto: Partial<CreateVendorContractDto>) {
    return this.contractService.updateContract(contractId, contractDto);
  }

  @Delete(':contractId')
  deleteContract(@Param('contractId') contractId: number) {
    return this.contractService.deleteContract(contractId);
  }
}
