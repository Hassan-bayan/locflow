import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsIn } from 'class-validator';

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
    @IsIn(['Project', 'Client', 'ClientOffice'], {
        message: 'modelName must be one of the following: Project, Client, or ClientOffice',
    })
    modelName: string;
}
