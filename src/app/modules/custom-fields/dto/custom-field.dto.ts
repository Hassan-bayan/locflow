import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";


export class CustomFieldValueDto {
    @ApiProperty({
      type: String,
      required: true,
      description: 'Attribute Value',
      example: 'Value1',
    })
    @IsNotEmpty()
    @IsString()
    attrValue: string;
  
    @ApiProperty({
      type: Number,
      required: true,
      description: 'Custom Field ID',
      example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    customFieldId: number;
  }