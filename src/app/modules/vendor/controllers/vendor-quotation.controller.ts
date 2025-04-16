import { Controller, Get, Post, Body, Param, Put, Delete, Query } from '@nestjs/common';
import { VendorQuotationService } from '../services/vendor-quotation.service';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@ApiTags('vendors')
@Controller('vendor-quotation')
export class VendorQuotationController {
  constructor(private readonly quotationService: VendorQuotationService) { }

  @Post()
  createQuotation(
    @Body() quotationDto: CreateVendorQuotationDto
  ) {
    return this.quotationService.createQuotation(quotationDto);
  }

  @Get()
async getAllQuotations(@Query() paginationDto: PaginationDto) {
  const result = await this.quotationService.findAll(paginationDto);
  return result; // ✅ result already includes { success, message, data }
}


  @Delete(':quotationId')
  deleteQuotation(@Param('quotationId') quotationId: number) {
    return this.quotationService.deleteQuotation(quotationId);
  }
}
