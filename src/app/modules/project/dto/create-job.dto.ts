import {
  IsNotEmpty,
  IsDate,
  IsNumber,
  IsArray,
  ArrayMinSize,
  IsString,
  IsEnum,
  IsOptional,
  Validate,
  ValidateNested,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsEndDateAfterStartDate } from 'src/app/shared/validations/endDateAfterStartDate';
import { ApiProperty } from '@nestjs/swagger';
import { ToolType } from 'src/app/shared/enums/tool-type.enum';

class UserWithRoleDto {
  @IsInt()
  userId: number;

  @IsOptional()
  @IsString()
  role?: string;
}

export class CreateJobDto {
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
  @IsOptional()
  @IsString()
  readonly clientService?: string;

  @ApiProperty({ enum: ToolType, required: false })
  @IsOptional()
  @IsEnum(ToolType)
  readonly toolType?: ToolType;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly projectId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly serviceId: number;

  @ApiProperty()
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

  @ApiProperty({ type: [UserWithRoleDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserWithRoleDto)
  readonly users?: UserWithRoleDto[];
}
