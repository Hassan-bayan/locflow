import { Injectable, NotFoundException } from '@nestjs/common';
import {
  CreateTransactionRequestDto,
  UpdateTransactionRequestDto,
} from '../dtos';
import { TransactionEntity } from '../entities/transaction.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { TransactionRepository } from '../repositories/transaction.repository';

@Injectable()
export class TransactionService {
  constructor(private readonly transactionRepository: TransactionRepository) {}

  private async generateReferenceNumber(): Promise<string> {
    const count = await this.transactionRepository.count();
    const nextReferenceNumber = count + 1;
    return `TR-${String(nextReferenceNumber).padStart(3, '0')}`;
  }

  public async createTransaction(
    createTransactionDto: CreateTransactionRequestDto,
  ): Promise<TransactionEntity> {
    const referenceNumber = await this.generateReferenceNumber();

    return await this.transactionRepository.create({
      ...createTransactionDto,
      referenceNumber,
    });
  }

  public async updateTransaction(
    id: number,
    updateTransactionDto: UpdateTransactionRequestDto,
  ): Promise<TransactionEntity> {
    const transaction = await this.transactionRepository.findOneById(id);

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    // Only update the fields that are present in the DTO
    const updatedFields: Partial<UpdateTransactionRequestDto> = {};

    if (updateTransactionDto.accountId) {
      updatedFields.accountId = updateTransactionDto.accountId;
    }

    if (updateTransactionDto.journalEntryId) {
      updatedFields.journalEntryId = updateTransactionDto.journalEntryId;
    }

    if (updateTransactionDto.type) {
      updatedFields.type = updateTransactionDto.type;
    }

    if (updateTransactionDto.amount) {
      updatedFields.amount = updateTransactionDto.amount;
    }

    await this.transactionRepository.update(
      { id },
      updatedFields as Partial<TransactionEntity>,
    );

    return await this.getTransactionById(id);
  }

  public async deleteTransaction(id: number): Promise<void> {
    const transaction = await this.transactionRepository.findOneById(id);

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    await this.transactionRepository.delete({ id });
  }

  public async getTransactionById(id: number): Promise<TransactionEntity> {
    return await this.transactionRepository.findOneById(id);
  }

  public async getAllTransactions(paginationDto: PaginationDto): Promise<{
    data: TransactionEntity[];
    totalCount: number;
    totalPage: number;
  }> {
    return await this.transactionRepository.findAllBy(paginationDto, {
      relations: [{ association: 'account' }, { association: 'journalEntry' }],
    });
  }
}
