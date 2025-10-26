import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreatePurchaseOrderDto {
    @ApiProperty({
        type: String,
        required: true,
        description: 'Name',
        example: 'PO-odvfnkowe',
    })
    @IsNotEmpty()
    @IsString()
    code: string;

    @ApiProperty({
        type: Number,
        required: true,
        description: 'Client Office',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    clientOfficeId?: number;

    @ApiProperty({
        type: Number,
        required: true,
        description: 'Total Price',
        example: 100000,
    })
    @IsNotEmpty()
    @IsNumber()
    totalPrice: number;

    @ApiProperty({
        type: Number,
        required: true,
        description: 'Currency',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    currencyId?: number;

    @ApiPropertyOptional({
        type: String,
        description: 'Attachment file URL',
        example: '/uploads/sample.pdf',
    })
    @IsOptional()
    @IsString()
    referenceLink?: string;

    @ApiPropertyOptional({
        type: String,
        description: 'Uploaded file URL',
        example: '/uploads/sample.pdf',
    })
    @IsOptional()
    @IsString()
    attachmentUrl?: string;

    @ApiProperty({
        type: Number,
        required: false,
        description: 'Job',
        example: 1,
    })
    @IsOptional()
    @IsNumber()
    jobId?: number;

}

export class UpdatePurchaseOrderDto extends PartialType(CreatePurchaseOrderDto){}