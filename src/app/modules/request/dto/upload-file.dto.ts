import { IsOptional, IsEnum, IsBoolean, IsString } from 'class-validator';

export class UploadFileDto {
  @IsEnum(['source', 'reference', 'instruction', 'other'])
  @IsOptional()
  attachmentType?: 'source' | 'reference' | 'instruction' | 'other' = 'other';

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsOptional()
  isPublic?: boolean = false;
}
