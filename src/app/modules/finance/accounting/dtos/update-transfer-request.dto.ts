import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class UpdateTransferRequestDto {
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
