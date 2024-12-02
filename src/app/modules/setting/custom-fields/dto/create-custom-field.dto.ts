import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsIn, IsOptional, IsBoolean } from 'class-validator';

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
        example: 'string',
    })
    @IsNotEmpty()
    @IsString()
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
}
