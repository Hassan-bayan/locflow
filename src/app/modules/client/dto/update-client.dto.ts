import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateNestedCustomFieldValueDto } from '../../setting/custom-fields/dto/update-nested-custom-field.dto';

export class UpdateClientDto {
    @ApiProperty({
      type: String,
      required: false,
      description: 'Name',
      example: 'John Doe',
    })
    @IsOptional()
    @IsString()
    name?: string;
  
    @ApiProperty({
      type: Boolean,
      required: false,
      description: 'Client type Company or individual',
      example: true,
    })
    @IsOptional()
    @IsBoolean()
    individual?: boolean;
  
    @ApiProperty({
      type: Number,
      required: false,
      description: 'Country',
      example: 1,
    })
    @IsOptional()
    @IsNumber()
    countryId?: number;
    
    @ApiProperty({
      type: Array,
      required: false,
      description: 'Custom Field Values with ID',
      example: [
        { id: '1', attrValue: 'Updated Value1' },
        { id: '2', attrValue: 'Updated Value2' },
      ],
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => UpdateNestedCustomFieldValueDto)
    customFieldValues?: UpdateNestedCustomFieldValueDto[];
  }
  