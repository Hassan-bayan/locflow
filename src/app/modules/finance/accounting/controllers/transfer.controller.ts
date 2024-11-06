import {
  CreateTransferRequestDto,
  GetTransfersByDateRangeRequestDto,
  UpdateTransferRequestDto,
} from '../dtos';
import { TransferEntity } from '../entities';
import { TransferService } from '../services/transfer.service';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';

@Controller('transfers')
export class TransferController {
  constructor(private readonly transferService: TransferService) {}

  @Post()
  public async createTransfer(
    @Body() createTransferRequestDto: CreateTransferRequestDto,
  ): Promise<TransferEntity> {
    return await this.transferService.createTransfer(createTransferRequestDto);
  }

  @Put(':id')
  public async updateTransfer(
    @Param('id') id: number,
    @Body() updateTransferDto: UpdateTransferRequestDto,
  ): Promise<TransferEntity> {
    return await this.transferService.updateTransfer(id, updateTransferDto);
  }

  @Delete(':id')
  public async deleteTransfer(@Param('id') id: number): Promise<void> {
    return await this.transferService.deleteTransfer(id);
  }

  @Get('account/:accountId')
  public async getTransfersByAccountId(
    @Param('accountId') accountId: number,
    @Query() { page, limit }: PaginationDto,
  ): Promise<TransferEntity[]> {
    return await this.transferService.getTransfersByAccountId(
      accountId,
      page,
      limit,
    );
  }

  @Get('date-range')
  public async getTransfersByDateRange(
    @Query()
    { limit, page, startDate, endDate }: GetTransfersByDateRangeRequestDto,
  ): Promise<TransferEntity[]> {
    return await this.transferService.getTransfersByDateRange(
      startDate,
      endDate,
      page,
      limit,
    );
  }

  @Get(':id')
  async getTransferDetails(@Param('id') id: number): Promise<TransferEntity> {
    return await this.transferService.getTransferDetails(id);
  }

  @Get()
  public async getAllTransfers(@Query() paginationDto: PaginationDto): Promise<{
    data: TransferEntity[];
    totalCount: number;
    totalPage: number;
  }> {
    return await this.transferService.getAllTransfers(paginationDto);
  }
}
