import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsEnum, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { UpdateNestedCustomFieldValueDto } from '../../setting/custom-fields/dto/update-nested-custom-field.dto';
import { SourceEnum } from '../enums/source.enum';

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
        type: String,
        required: false,
        description: 'Lead Source',
        example: 1,
    })
    @IsOptional()
    @IsEnum(SourceEnum)
    source?: SourceEnum;

    @ApiProperty({
        type: String,
        required: false,
        description: 'note',
        example: 'note for client',
    })
    @IsOptional()
    @IsString()
    note?: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Tax Number',
        example: '123',
    })
    @IsString()
    @IsOptional()
    taxNo?: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Tax Number 2',
        example: '123',
    })
    @IsString()
    @IsOptional()
    taxNo2?: string;

    @ApiProperty({
        type: String,
        required: false,
        description: 'Client Email',
        example: 'client@email.com',
    })
    @IsString()
    @IsOptional()
    email?: string;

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
