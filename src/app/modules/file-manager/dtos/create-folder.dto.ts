import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFolderDto {
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @IsOptional()
  @IsNumber()
  parentId?: number;

  @IsOptional()
  @IsString()
  readonly referenceType?: string;

  @IsOptional()
  @IsNumber()
  readonly referenceId?: number;
}
