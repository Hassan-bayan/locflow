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
  IsEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';
import { ApiProperty } from '@nestjs/swagger';
import { CreatNestedTaskDto } from './create-nested-tasks.dto ';

export class TargetLanguageWorkQuantityDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly targetLanguageId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly workQuantity: number;
}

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

  @ApiProperty()
  @IsEmpty()
  readonly workQuantity: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly sourceLanguageId: number;

  @ApiProperty()
  @ApiProperty({ type: [TargetLanguageWorkQuantityDto] })
  @IsNotEmpty()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TargetLanguageWorkQuantityDto)
  readonly targetLanguageWorkQuantities: TargetLanguageWorkQuantityDto[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly calculationUnitId: number;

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
