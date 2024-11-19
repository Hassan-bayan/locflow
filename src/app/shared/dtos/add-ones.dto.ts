import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsArray, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";

export class AddOnesDto {

    @ApiProperty({
        type: String,
        required: true,
        description: 'Attribute Name',
        example: 'birthday',
    })
    @IsNotEmpty()
    @IsString()
    attrName: string;

    // @ApiProperty({
    //     type: String,
    //     required: true,
    //     description: 'Attribute value',
    //     example: '2029',
    // })
    // @IsNotEmpty()
    // @IsString()
    // attrValue: string;

    @ApiProperty({
        type: Array,
        required: false,
        description: 'Additional Attribute Values',
        // example: [
        //   { entityType: 'client', attrName: 'customField1', entityId: 1 },
        // ],
    })
    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AttrValuesDto)
    addOnes?: AttrValuesDto[];

}


class AttrValuesDto {
    @ApiProperty()
    @IsNotEmpty()
    @IsString()
    readonly attrValue: string;
}
