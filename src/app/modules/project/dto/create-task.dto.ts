import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';
import { IsEndDateAfterStartDate } from '../../../../app/shared/validations/endDateAfterStartDate';
import { TaskType } from '../enums/task-type.enum';

export class CreateTaskDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  readonly name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  readonly jobId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly calculationUnitId: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly description: string;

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
  @IsNumber()
  readonly vendorId: number;

  @ApiProperty()
  @IsOptional()
  @IsNumber()
  readonly workQuantity: number;

  @ApiProperty({ type: [Number], required: false, example: [1, 2, 3] })
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  readonly leTeam?: number[];

  @ApiProperty()
  @IsOptional()
  @IsString()
  readonly clientService?: string;

  @ApiProperty({ enum: TaskType, example: TaskType.IN_HOUSE_TRANSLATION })
  @IsNotEmpty()
  @IsEnum(TaskType)
  readonly type: TaskType;

  @ApiProperty({
    type: 'array',
    items: { type: 'string', format: 'binary' },
    required: false,
  })
  readonly files?: Express.Multer.File[];

  @ApiProperty({ required: false, example: true })
  @IsOptional()
  @IsBoolean()
  readonly vendorBillable?: boolean;
}
