import {
  IsNotEmpty,
  IsString,
  IsDate,
  ValidateNested,
  IsNumber,
  IsOptional,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateJournalEntryDto {
  @IsOptional()
  @IsString()
  readonly description: string;

  @IsNotEmpty()
  @IsDate()
  readonly date: Date;

  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateJournalEntryLineDto)
  readonly lines: CreateJournalEntryLineDto[];
}

export class CreateJournalEntryLineDto {
  @IsNotEmpty()
  @IsNumber()
  readonly accountId: number;

  @IsNotEmpty()
  @IsNumber()
  readonly debit: number;

  @IsNotEmpty()
  @IsNumber()
  readonly credit: number;

  @IsString()
  @IsOptional()
  readonly comment?: string;
}
