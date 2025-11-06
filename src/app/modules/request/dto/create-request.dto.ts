import {
  IsNotEmpty,
  IsString,
  IsEnum,
  IsNumber,
  IsOptional,
  IsArray,
  IsBoolean,
  IsObject,
  ValidateNested,
  IsDateString,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

const ToNullTransformer = Transform(({ value }) => {
  if (value === '' || value === 0 || value === '0') {
    return null;
  }
  return value;
});

export class CreateRequestAttachmentDto {
  @IsNumber()
  @IsNotEmpty()
  fileId: number;

  @IsEnum(['source', 'reference', 'instruction', 'other'])
  @IsNotEmpty()
  attachmentType: 'source' | 'reference' | 'instruction' | 'other';

  @IsString()
  @IsOptional()
  description?: string;

  @IsBoolean()
  @IsNotEmpty()
  isPublic: boolean;
}

export class CreateRequestDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(['vm', 'le', 'dtp', 'quote_request'])
  @IsNotEmpty()
  requestType: 'vm' | 'le' | 'dtp' | 'quote_request';

  @IsString()
  @IsNotEmpty()
  requestPurpose: string;

  @IsEnum(['low', 'medium', 'high', 'urgent'])
  @IsOptional()
  priority?: 'low' | 'medium' | 'high' | 'urgent';

  @IsDateString()
  @IsOptional()
  expectedTaT?: string; // ISO string format

  @IsDateString()
  @IsNotEmpty()
  deadlineDate: string; // ISO string format

  @IsOptional()
  @IsNumber({}, { message: 'taskId must be a number' })
  @ToNullTransformer
  taskId?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'jobId must be a number' })
  @ToNullTransformer
  jobId?: number | null;

  @IsObject()
  @IsOptional()
  clientInfo?: object;

  @IsBoolean()
  @IsOptional()
  useTaskService?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsObject()
  @IsOptional()
  customFields?: object;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRequestAttachmentDto)
  @IsOptional()
  attachments?: CreateRequestAttachmentDto[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  people?: string[];
}
