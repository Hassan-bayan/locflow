import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class BaseWWC {
    @ApiProperty({
      type: Number,
      required: false,
      description: 'ID of the WWC entry (optional for creation)',
      example: 36,
    })
    @IsOptional()
    @IsNumber()
    id?: number;
  
    @ApiProperty({
      type: String,
      required: true,
      description: 'Type',
      example: 'Perfect Match',
    })
    @IsNotEmpty()
    @IsString()
    name: string;
  
    @ApiProperty({
      type: Number,
      required: true,
      description: 'Percentage',
      example: 90,
    })
    @IsNotEmpty()
    @IsNumber()
    weight: number;
  }
  