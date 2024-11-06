import {
  IsNotEmpty,
  IsDate,
  IsNumber,
  IsArray,
  ArrayMinSize,
  IsString,
  IsOptional,
  Validate,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';
import { ApiProperty } from '@nestjs/swagger';
import { CreatNestedTaskDto } from './create-nested-tasks.dto ';

export class CreatNestedJobDto {

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  readonly startDate: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Validate(IsEndDateAfterStartDate)
  readonly endDate: Date;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly serviceId: number;

  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @IsNumber({}, { each: true })
  readonly targetLanguageIds: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly sourceLanguageId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly jobInstructions?: string;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatNestedTaskDto)
  readonly tasks?: CreatNestedTaskDto[];
}
