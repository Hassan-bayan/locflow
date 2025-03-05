import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { VendorQuotationService } from '../services/vendor-quotation.service';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';

@Controller('vendor/:vendorId/quotations')
export class VendorQuotationController {
  constructor(private readonly quotationService: VendorQuotationService) {}

  @Post()
  createQuotation(
    @Param('vendorId') vendorId: number,
    @Body() quotationDto: CreateVendorQuotationDto
  ) {
    return this.quotationService.createQuotation(vendorId, quotationDto);
  }

  @Get()
  getQuotations(@Param('vendorId') vendorId: number) {
    return this.quotationService.getQuotationsForVendor(vendorId);
  }

  @Put(':quotationId')
  updateQuotation(
    @Param('quotationId') quotationId: number,
    @Body() quotationDto: Partial<CreateVendorQuotationDto>
  ) {
    return this.quotationService.updateQuotation(quotationId, quotationDto);
  }

  @Delete(':quotationId')
  deleteQuotation(@Param('quotationId') quotationId: number) {
    return this.quotationService.deleteQuotation(quotationId);
  }
}
