import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import {
    registerDecorator,
    ValidationOptions,
    ValidationArguments,
} from 'class-validator';


export class CreatePurchaseOrderDto {
    @ApiProperty({ type: String, required: true, example: 'PO-odvfnkowe' })
    @IsNotEmpty()
    @IsString()
    code: string;

    @ApiProperty({ type: Number, required: true, example: 100000 })
    @IsNotEmpty()
    @IsNumber()
    totalPrice: number;

    @ApiProperty({ type: Number, required: false, example: 1 })
    @IsOptional()
    @IsNumber()
    @IsJobPriceValid('totalPrice', {
        message: 'jobPrice cannot be greater than totalPrice',
    })
    jobPrice?: number;

    @ApiProperty({ type: Number, required: true, example: 1 })
    @IsNotEmpty()
    @IsNumber()
    currencyId?: number;

    @ApiPropertyOptional({ type: String, example: '/uploads/sample.pdf' })
    @IsOptional()
    @IsString()
    attachmentUrl?: string;

    @ApiPropertyOptional({ type: String, example: '/uploads/sample.pdf' })
    @IsOptional()
    @IsString()
    referenceLink?: string;

    @ApiProperty({ type: Number, required: false, example: 1 })
    @IsOptional()
    @IsNumber()
    jobId?: number;

    @ApiProperty({
        type: Number,
        required: true,
        description: 'Client Office',
        example: 1,
    })
    @IsNotEmpty()
    @IsNumber()
    clientOfficeId?: number;
}

export class UpdatePurchaseOrderDto extends PartialType(CreatePurchaseOrderDto) { }


export function IsJobPriceValid(property: string, validationOptions?: ValidationOptions) {
    return function (object: any, propertyName: string) {
        registerDecorator({
            name: 'isJobPriceValid',
            target: object.constructor,
            propertyName: propertyName,
            constraints: [property],
            options: validationOptions,
            validator: {
                validate(value: any, args: ValidationArguments) {
                    const [relatedPropertyName] = args.constraints;
                    const totalPrice = (args.object as any)[relatedPropertyName];
                    if (value === undefined || value === null) return true; // optional field
                    return totalPrice === undefined || value <= totalPrice;
                },
                defaultMessage(args: ValidationArguments) {
                    const [relatedPropertyName] = args.constraints;
                    return `${args.property} cannot be greater than ${relatedPropertyName}`;
                },
            },
        });
    };
}
