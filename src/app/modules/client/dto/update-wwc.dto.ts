import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty } from "class-validator";
import { BaseWWC } from "./base-wwc.dto";


export class UpdateWWC extends BaseWWC {
    @ApiProperty({
      type: Number,
      required: true,
      description: 'ID of the WWC entry to update',
    })
    @IsNotEmpty()
    id: number;
  }