import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { TransactionEntity } from '../entities/transaction.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { TransactionService } from '../services/transaction.service';
import {
  CreateTransactionRequestDto,
  UpdateTransactionRequestDto,
} from '../dtos';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post()
  async createTransaction(
    @Body() createTransactionDto: CreateTransactionRequestDto,
  ): Promise<TransactionEntity> {
    return await this.transactionService.createTransaction(
      createTransactionDto,
    );
  }

  @Put(':id')
  async updateTransaction(
    @Param('id') id: number,
    @Body() updateTransactionDto: UpdateTransactionRequestDto,
  ): Promise<TransactionEntity> {
    return await this.transactionService.updateTransaction(
      id,
      updateTransactionDto,
    );
  }

  @Delete(':id')
  async deleteTransaction(@Param('id') id: number): Promise<void> {
    return await this.transactionService.deleteTransaction(id);
  }

  @Get(':id')
  async getTransactionById(
    @Param('id') id: number,
  ): Promise<TransactionEntity> {
    return await this.transactionService.getTransactionById(id);
  }

  @Get()
  async getAllTransactions(@Query() paginationDto: PaginationDto): Promise<{
    data: TransactionEntity[];
    totalCount: number;
    totalPage: number;
  }> {
    return await this.transactionService.getAllTransactions(paginationDto);
  }
}
