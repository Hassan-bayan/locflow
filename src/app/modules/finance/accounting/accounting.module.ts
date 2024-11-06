import { Module } from '@nestjs/common';
import {
  AccountService,
  JournalEntryService,
  TransactionService,
  TransferService,
} from './services';
import {
  AccountController,
  JournalEntryController,
  TransactionController,
  TransferController,
} from './controllers';
import {
  AccountRepository,
  JournalEntryLinesRepository,
  JournalEntryRepository,
  TransactionRepository,
  TransferRepository,
} from './repositories';
import { SequelizeModule } from '@nestjs/sequelize';
import {
  AccountEntity,
  AccountTypeEntity,
  JournalEntryEntity,
  JournalEntryLinesEntity,
  TransactionEntity,
  TransferEntity,
} from './entities';
import { CurrencyModule } from '../../setting/currency/currency.module';
import { AccountTypeRepository } from './repositories/account-type.repository';

@Module({
  imports: [
    SequelizeModule.forFeature([
      AccountTypeEntity,
      AccountEntity,
      JournalEntryEntity,
      JournalEntryLinesEntity,
      TransactionEntity,
      TransferEntity,
    ]),
    CurrencyModule,
  ],
  controllers: [
    AccountController,
    JournalEntryController,
    TransactionController,
    TransferController,
  ],
  providers: [
    AccountRepository,
    AccountTypeRepository,
    AccountService,
    JournalEntryService,
    TransactionService,
    TransferService,
    JournalEntryRepository,
    JournalEntryLinesRepository,
    TransactionRepository,
    TransferRepository,
  ],
  exports: [],
})
export class AccountingModule {}
