import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsString } from "class-validator";


export class UpdateNestedCustomFieldValueDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'ID of the custom field value',
    example: '1',
  })
  @IsNumber()
  @IsNotEmpty()
  id: number;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Updated value for the custom field',
    example: 'Updated Value1',
  })
  @IsString()
  @IsNotEmpty()
  attrValue: string;
}