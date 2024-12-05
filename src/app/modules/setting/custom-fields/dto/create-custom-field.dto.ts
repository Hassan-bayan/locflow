import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsIn, IsOptional, IsBoolean, IsArray, ArrayUnique } from 'class-validator';

export class CreateCustomFieldDto {

    @ApiProperty({
        type: String,
        required: true,
        description: 'Field Name',
        example: 'Birthdate',
    })
    @IsNotEmpty()
    @IsString()
    name: string;

    @ApiProperty({
        type: String,
        required: true,
        description: 'Data type',
        example: 'String',
    })
    @IsNotEmpty()
    @IsString()
    @IsIn(['Number', 'Text', 'TextArea', 'Date', 'Boolean', 'DropDown'], {
        message: 'dataType must be one of the following: Number, Text, TextArea, Date, Boolean, or DropDown',
    })
    dataType: string;

    @ApiProperty({
        type: String,
        required: true,
        description: 'Associated model',
        example: "Project",
    })
    @IsNotEmpty()
    @IsString()
    @IsIn(['Project', 'Client', 'ClientOffice', 'Vendor'], {
        message: 'modelName must be one of the following: Project, Client, ClientOffice or Vendor',
    })
    modelName: string;

    @ApiProperty({
        type: Boolean,
        required: false,
        description: 'Indicates if the field is searchable',
    })
    @IsOptional()
    @IsBoolean()
    isSearchable?: boolean;

    @ApiProperty({
        type: [String],
        required: false,
        description: 'Dropdown options as an array of strings or numbers',
        example: ['Option 1', 'Option 2'],
    })
    @IsOptional()
    @IsArray()
    @ArrayUnique()
    dropDown?: (string | number)[];
}
