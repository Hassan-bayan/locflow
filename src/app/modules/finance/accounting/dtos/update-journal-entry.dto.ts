import {
  IsNotEmpty,
  IsString,
  IsDate,
  ValidateNested,
  IsNumber,
  IsOptional,
  ArrayMinSize,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';

export class UpdateJournalEntryDto {
  @IsOptional()
  @IsString()
  readonly description: string;

  @IsNotEmpty()
  @IsDate()
  readonly date: Date;

  @IsOptional()
  // @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateJournalEntryLineDto)
  readonly deletedLines?: UpdateJournalEntryLineDto[];

  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UpdateJournalEntryLineDto)
  readonly lines: UpdateJournalEntryLineDto[];
}

export class UpdateJournalEntryLineDto {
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

  @IsUUID()
  @IsOptional()
  readonly uuid: string;
}
