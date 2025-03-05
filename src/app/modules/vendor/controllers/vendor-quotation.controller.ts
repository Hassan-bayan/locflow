import { Controller, Get, Post, Body, Param, Put, Delete } from '@nestjs/common';
import { VendorQuotationService } from '../services/vendor-quotation.service';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('vendors')
@Controller('vendor-quotation')
export class VendorQuotationController {
  constructor(private readonly quotationService: VendorQuotationService) {}

  @Post()
  createQuotation(
    @Body() quotationDto: CreateVendorQuotationDto
  ) {
    return this.quotationService.createQuotation(quotationDto);
  }

  @Get()
  getAllQuotations() {
    return this.quotationService.getAllQuotations();
  }

  
  @Delete(':quotationId')
  deleteQuotation(@Param('quotationId') quotationId: number) {
    return this.quotationService.deleteQuotation(quotationId);
  }
}
