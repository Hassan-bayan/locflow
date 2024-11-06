import { IsEnum, IsNotEmpty, IsString, IsDateString } from 'class-validator';
import { DegreeEnum } from '../enums/degree.enum';
import { GradeEnum } from '../enums/grade.enum';

export class CreateEducationDto {
  @IsNotEmpty()
  @IsString()
  organization?: string;

  @IsNotEmpty()
  @IsString()
  fieldOfStudy?: string;

  @IsNotEmpty()
  @IsEnum(DegreeEnum)
  degree: DegreeEnum;

  @IsNotEmpty()
  @IsEnum(GradeEnum)
  grade: GradeEnum;

  @IsNotEmpty()
  @IsDateString()
  from: Date;

  @IsNotEmpty()
  @IsDateString()
  to: Date;

  @IsNotEmpty()
  vendorId: number;
}
