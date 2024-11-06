import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsString,
} from 'class-validator';
import { ExperienceLevelEnum } from '../enums/experience-level.enum';

export class CreateFieldDto {
  @IsNotEmpty()
  @IsNumber()
  specializationId?: number;

  @IsNotEmpty()
  @IsNumber()
  yearOfExperience: number;

  @IsOptional()
  @IsNumber()
  accountId?: number;

  @IsNotEmpty()
  @IsEnum(ExperienceLevelEnum)
  experienceLevel: ExperienceLevelEnum;

  @IsNotEmpty()
  @IsString()
  wordCount: string;

  @IsNotEmpty()
  @IsNumber()
  vendorId: number;
}
