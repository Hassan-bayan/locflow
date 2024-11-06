import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from 'class-validator';
import { TransactionTypeEnum } from '../enums/transaction-type.enum';

export class UpdateTransactionRequestDto {
  @IsOptional()
  @IsNumber()
  @IsPositive()
  accountId?: number;

  @IsOptional()
  @IsNumber()
  @IsPositive()
  journalEntryId?: number;

  @IsOptional()
  @IsEnum(TransactionTypeEnum)
  type?: TransactionTypeEnum;

  @IsOptional()
  @IsNumber()
  @IsNotEmpty()
  amount?: number;

  @IsOptional()
  @IsString()
  description?: string;
}
