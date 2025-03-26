import { Controller, Get, Post, Body, Param, Put, Delete, Query } from '@nestjs/common';
import { VendorQuotationService } from '../services/vendor-quotation.service';
import { CreateVendorQuotationDto } from '../dtos/vendor-quotation.dto';
import { ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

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
  async getAllQuotations(
   @Query() paginationDto: PaginationDto,

     ) {
       return await this.quotationService.findAll(paginationDto);
     }



  @Delete(':quotationId')
  deleteQuotation(@Param('quotationId') quotationId: number) {
    return this.quotationService.deleteQuotation(quotationId);
  }
}
