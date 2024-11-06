import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';
import { TransactionTypeEnum } from '../enums/transaction-type.enum';

export class CreateTransactionRequestDto {
  @IsNumber()
  @IsPositive()
  @Min(1)
  accountId: number;

  @IsNumber()
  @IsPositive()
  @Min(1)
  journalEntryId: number;

  @IsString()
  @IsNotEmpty()
  @IsEnum(TransactionTypeEnum)
  type: TransactionTypeEnum;

  @IsNumber()
  @IsNotEmpty()
  @Min(0.01)
  amount: number;

  @IsNotEmpty()
  @IsString()
  description: string;
}
