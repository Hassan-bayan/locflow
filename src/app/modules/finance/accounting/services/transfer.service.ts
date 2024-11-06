import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { Op } from 'sequelize';
import { TransferEntity } from '../entities';
import { Sequelize } from 'sequelize-typescript';
import { TransferRepository } from '../repositories/transfer.repository';
import { AccountEntity } from '../entities';
import { AccountRepository } from '../repositories';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CreateTransferRequestDto, UpdateTransferRequestDto } from '../dtos';

@Injectable()
export class TransferService {
  constructor(
    private readonly sequelize: Sequelize,
    private readonly accountRepository: AccountRepository,
    private readonly transferRepository: TransferRepository,
  ) {}

  private async generateReferenceNumber(): Promise<string> {
    const count = await this.transferRepository.count();
    const nextReferenceNumber = count + 1;
    return `TRF-${String(nextReferenceNumber).padStart(3, '0')}`;
  }

  public async createTransfer(
    createTransferDto: CreateTransferRequestDto,
  ): Promise<TransferEntity> {
    const { fromAccountId, toAccountId, amount } = createTransferDto;

    if (fromAccountId === toAccountId) {
      throw new BadRequestException(
        "You can't transfer from and to within the same account",
      );
    }

    const referenceNumber = await this.generateReferenceNumber();

    const fromAccount = await this.accountRepository.findOneById(fromAccountId);
    const toAccount = await this.accountRepository.findOneById(toAccountId);

    if (!fromAccount || !toAccount) {
      throw new BadRequestException('Invalid account ID(s)');
    }

    fromAccount.balance = parseFloat(fromAccount.balance as any);
    toAccount.balance = parseFloat(toAccount.balance as any);

    if (fromAccount.balance < amount) {
      throw new BadRequestException('Sorry, insufficient balance');
    }

    return await this.sequelize.transaction(async () => {
      fromAccount.balance -= amount;
      toAccount.balance += amount;

      await fromAccount.save();
      await toAccount.save();

      const transfer = await this.transferRepository.create({
        ...createTransferDto,
        referenceNumber,
      });

      return await this.transferRepository.findOne(
        { id: transfer.id },
        {
          include: [
            { model: AccountEntity, as: 'fromAccount' },
            { model: AccountEntity, as: 'toAccount' },
          ],
        },
      );
    });
  }

  public async updateTransfer(
    transferId: number,
    updateTransferDto: UpdateTransferRequestDto,
  ): Promise<TransferEntity> {
    const { fromAccountId, toAccountId, amount } = updateTransferDto;

    if (fromAccountId === toAccountId) {
      throw new BadRequestException(
        "You can't transfer from and to within the same account",
      );
    }

    const transfer = await this.transferRepository.findOneById(transferId);
    if (!transfer) {
      throw new NotFoundException('Transfer not found');
    }

    const fromAccount = await this.accountRepository.findOneById(
      transfer.fromAccountId,
    );
    const toAccount = await this.accountRepository.findOneById(
      transfer.toAccountId,
    );

    if (!fromAccount || !toAccount) {
      throw new BadRequestException('Invalid account ID(s)');
    }

    return await this.sequelize.transaction(async () => {
      fromAccount.balance += transfer.amount;
      toAccount.balance -= transfer.amount;

      if (fromAccount.balance < amount) {
        throw new BadRequestException('Insufficient balance');
      }

      fromAccount.balance -= amount;
      toAccount.balance += amount;

      await fromAccount.save();
      await toAccount.save();

      await transfer.update({
        ...updateTransferDto,
      });

      return await this.transferRepository.findOne(
        { id: transfer.id },
        {
          include: [
            { model: AccountEntity, as: 'fromAccount' },
            { model: AccountEntity, as: 'toAccount' },
          ],
        },
      );
    });
  }

  public async deleteTransfer(transferId: number): Promise<void> {
    const transfer = await this.transferRepository.findOneById(transferId);

    if (!transfer) {
      throw new BadRequestException('Transfer not found');
    }

    await this.transferRepository.delete({ id: transferId });
  }

  public async getAllTransfers(paginationDto: PaginationDto): Promise<{
    data: TransferEntity[];
    totalCount: number;
    totalPage: number;
  }> {
    return await this.transferRepository.findAllBy(paginationDto, {
      relations: [{ association: 'fromAccount' }, { association: 'toAccount' }],
    });
  }

  public async getTransferDetails(transferId: number): Promise<TransferEntity> {
    const transfer = await this.transferRepository.findOne(
      { id: transferId },
      {
        include: [
          { model: AccountEntity, as: 'fromAccount' },
          { model: AccountEntity, as: 'toAccount' },
        ],
      },
    );

    if (!transfer) {
      throw new BadRequestException('Transfer not found');
    }

    return transfer;
  }

  public async getTransfersByAccountId(
    accountId: number,
    page: number,
    limit: number,
  ): Promise<TransferEntity[]> {
    const offset = (page - 1) * limit;
    return await this.transferRepository.findAll({
      where: {
        [Op.or]: [{ fromAccountId: accountId }, { toAccountId: accountId }],
      },
      include: [
        { model: AccountEntity, as: 'fromAccount' },
        { model: AccountEntity, as: 'toAccount' },
      ],
      limit,
      offset,
    });
  }

  public async getTransfersByDateRange(
    startDate: string,
    endDate: string,
    page,
    limit,
  ): Promise<TransferEntity[]> {
    const offset = (page - 1) * limit;

    return await this.transferRepository.findAll({
      where: {
        createdAt: {
          [Op.between]: [new Date(startDate), new Date(endDate)],
        },
      },
      include: [
        { model: AccountEntity, as: 'fromAccount' },
        { model: AccountEntity, as: 'toAccount' },
      ],
      limit,
      offset,
    });
  }
}
