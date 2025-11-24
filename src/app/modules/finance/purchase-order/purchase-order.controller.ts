import { Req, Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors, UploadedFile, BadRequestException, ValidationPipe, Put } from '@nestjs/common';
import { PurchaseOrderService } from './purchase-order.service';
import { CreatePurchaseOrderDto, UpdatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { CurrentUserDto } from '../../../../app/shared/dtos/current-user.dto';
import { GetUser } from '../../../../app/shared/decorators/user.decorator';
import { FileInterceptor } from '@nestjs/platform-express';
import { Request } from 'express';
import { PurchaseOrderQueryDto } from './dto/po-query.dto';
import { DashboardFilter } from './dto/filter-dashboard.dto';



@ApiBearerAuth()
@ApiTags('Purchase Order')
@Controller('purchase-order')
export class PurchaseOrderController {
  constructor(private readonly purchaseOrderService: PurchaseOrderService) { }

  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'code' },
        clientOfficeId: { type: 'number' },
        currencyId: { type: 'number' },
        totalPrice: { type: 'number' },
        attachmentUrl: { type: 'string', format: 'binary' },
      },
    },
  })
  @Post()
  @UseInterceptors(FileInterceptor('attachmentUrl', {
    dest: './uploads',
  }))
  create(
    @GetUser() user: CurrentUserDto,
    @Body(new ValidationPipe()) createPurchaseOrderDto: CreatePurchaseOrderDto,
    @UploadedFile() attachmentUrl: Express.Multer.File,
    @Req() req: Request
  ) {
    if (!attachmentUrl) {
      throw new BadRequestException('File is required');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const fileUrl = `${baseUrl}/uploads/${attachmentUrl.filename}`;

    return this.purchaseOrderService.create(user, {
      ...createPurchaseOrderDto,
      attachmentUrl: fileUrl,
    });
  }

  @Get('dashboard')
  dashboard(
    @GetUser() user: CurrentUserDto,
    @Query() query: DashboardFilter,
  ) {
    return this.purchaseOrderService.dashboard(user, query);
  }

  @Get()
  findAll(
    @GetUser() user: CurrentUserDto,
    @Query() query: PurchaseOrderQueryDto,
  ) {
    return this.purchaseOrderService.findAllPos(user, query);
  }

  @Put(':uuid')
  async update(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updatePurchaseOrderDto: UpdatePurchaseOrderDto,
  ) {
    return this.purchaseOrderService.update(user, uuid, updatePurchaseOrderDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.purchaseOrderService.findPOByUuId(user, uuid);
  }

  @Put(':uuid/close')
  async close(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return this.purchaseOrderService.closePO(user, uuid);
  }


  @Delete(':purchaseOrderId/job/:jobId')
  async removeJobFromPurchaseOrder(
    @Param('purchaseOrderId') purchaseOrderId: number,
    @Param('jobId') jobId: number,
  ) {
    return this.purchaseOrderService.remove(
      purchaseOrderId,
      jobId,
    );
  }

}
