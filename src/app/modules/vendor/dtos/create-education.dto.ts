import { IsDate, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { DegreeEnum } from '../enums/degree.enum';
import { GradeEnum } from '../enums/grade.enum';
import { ApiProperty } from '@nestjs/swagger';

export class CreateEducationDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  organization?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  fieldOfStudy?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(DegreeEnum)
  degree: DegreeEnum;

  @ApiProperty()
  @IsNotEmpty()
  @IsEnum(GradeEnum)
  grade: GradeEnum;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  from: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  to: Date;

  @ApiProperty()
  @IsNotEmpty()
  vendorId: number;
}
