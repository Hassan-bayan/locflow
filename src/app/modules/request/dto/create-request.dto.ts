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
import { Type } from 'class-transformer';

export class CreateRequestTaskDto {
  @IsString()
  @IsNotEmpty()
  category: string;

  @IsNumber()
  @IsNotEmpty()
  serviceId: number;

  @IsNumber()
  @IsNotEmpty()
  sourceLanguageId: number;

  @IsNumber()
  @IsNotEmpty()
  targetLanguageId: number;

  @IsString()
  @IsNotEmpty()
  field: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsNumber()
  @IsNotEmpty()
  quantity: number;

  @IsNumber()
  @IsNotEmpty()
  workUnitId: number;

  @IsNumber()
  @IsNotEmpty()
  callingRate: number;

  @IsNumber()
  @IsNotEmpty()
  price: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsObject()
  @IsOptional()
  additionalRequirements?: object;
}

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

  @IsEnum(['vm', 'le', 'dtp'])
  @IsNotEmpty()
  requestType: 'vm' | 'le' | 'dtp';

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

  @IsNumber()
  @IsOptional()
  taskId?: number;

  @IsNumber()
  @IsOptional()
  jobId?: number;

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
  @Type(() => CreateRequestTaskDto)
  @IsOptional()
  requestTasks?: CreateRequestTaskDto[];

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
