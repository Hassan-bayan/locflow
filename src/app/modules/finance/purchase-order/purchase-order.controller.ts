import {Req, Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors, UploadedFile, BadRequestException, ValidationPipe } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';
import { ApiBody, ApiTags } from '@nestjs/swagger';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Request } from 'express';


 
@ApiTags('Purchase Order')
@Controller('purchase-order')
export class PurchaseOrderController {
  constructor(private readonly purchaseOrderService: PurchaseOrderService) { }

  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'code' },
        clientOfficeId: { type: 'number'},
        currencyId: { type: 'number'},
        totalPrice: { type: 'number'},
        attachmentUrl: { type: 'string', format: 'binary' },
      },
    },
  })
   @Post()
@UseInterceptors(FileInterceptor('attachmentUrl', {
  dest: './uploads',
}))
create(
  @GetUser('tenantId') user: CurrentUserDto,
  @Body(new ValidationPipe()) createPurchaseOrderDto: CreatePurchaseOrderDto,
  @UploadedFile() attachmentUrl: Express.Multer.File,
  @Req() req: Request
) {
  if (!attachmentUrl) {
    throw new BadRequestException('File is required');
  }

  // Detect base URL automatically from request
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  const fileUrl = `${baseUrl}/uploads/${attachmentUrl.filename}`;

  return this.purchaseOrderService.create(user, {
    ...createPurchaseOrderDto,
    attachmentUrl: fileUrl,
  });
}


  @Get()
  findAll(@GetUser() user: CurrentUserDto,
    @Query() paginationDto: PaginationDto) {
    return this.purchaseOrderService.findAll(user, paginationDto);
  }

  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.purchaseOrderService.findOne(uuid);
  }

  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @Body() updatePurchaseOrderDto: UpdatePurchaseOrderDto) {
    return this.purchaseOrderService.update(uuid, updatePurchaseOrderDto);
  }

  @Delete(':uuid')
  remove(@Param('uuid') uuid: string) {
    return this.purchaseOrderService.remove(uuid);
  }
}
