import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class CreateTransferRequestDto {
  @IsNotEmpty()
  @IsNumber()
  fromAccountId: number;

  @IsNotEmpty()
  @IsNumber()
  toAccountId: number;

  @IsNotEmpty()
  @IsNumber()
  amount: number;

  @IsNotEmpty()
  @IsString()
  description: string;
}
