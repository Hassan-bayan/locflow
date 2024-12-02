import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsNumber,
  IsDate,
  Validate,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';
import { CreateJobDto } from './create-job.dto';
import { ApiProperty } from '@nestjs/swagger';
import { CreatNestedJobDto } from './create-nested-jobs.dto ';
import { AddOnesDto } from '../../../../app/shared/dtos/add-ones.dto';
import { CustomFieldValueDto } from '../../setting/custom-fields/dto/custom-field.dto';

export class CreateNestedProjectDto {

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly specializationId?: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly accountId?: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly primaryPMId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly clientOfficeId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly secondaryPMId?: number;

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
  readonly deadline: Date;

  // @ApiProperty()
  // @IsOptional()
  // @IsString()
  // readonly description?: string;

  // @ApiProperty()
  // @IsOptional()
  // @IsString()
  // readonly clientNote?: string;

  // @ApiProperty()
  // @IsOptional()
  // @IsString()
  // readonly internalNote?: string;

  @ApiProperty()
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreatNestedJobDto)
  readonly jobs?: CreatNestedJobDto[];

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Additional AddOnes',
    example: [
      { entityType: 'client', attrName: 'customField1', entityId: 1 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AddOnesDto)
  addOnes?: AddOnesDto[];

  @ApiProperty({
    type: Array,
    required: false,
    description: 'Custom Field Values',
    example: [
      { attrValue: 'Value1', customFieldId: 1 },
      { attrValue: 'Value2', customFieldId: 2 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CustomFieldValueDto)
  customFieldValues?: CustomFieldValueDto[];
  
}
