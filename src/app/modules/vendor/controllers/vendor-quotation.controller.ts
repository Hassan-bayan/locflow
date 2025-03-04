import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { VendorQuotationService } from '../services/vendor-quotation.service';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto'; // ✅ Correct import

@Controller('vendor/:vendorId/quotations')
export class VendorQuotationController {
  constructor(private readonly contractService: VendorQuotationService) {}

  @Get()
  getContracts(@Param('vendorId') vendorId: number) {
    return this.contractService.getQuotationsForVendor(vendorId);
  }

  @Put(':contractId')
  updateContract(
    @Param('contractId') contractId: number, 
    @Body() contractDto: Partial<CreateVendorQuotationDto> // ✅ Use the correct DTO
  ) {
    return this.contractService.updateQuotation(contractId, contractDto);
  }

  @Delete(':contractId')
  deleteContract(@Param('contractId') contractId: number) {
    return this.contractService.deleteQuotation(contractId);
  }
}
