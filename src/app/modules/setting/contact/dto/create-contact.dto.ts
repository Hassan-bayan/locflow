import { ApiProperty } from '@nestjs/swagger';
import { ContactTypeEnum } from '../enums/contact-type.enum';
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPhoneNumber,
  IsString,
} from 'class-validator';
import { Gender } from 'src/app/shared/enums/gender.enum';

export class CreateContactDto {
  @ApiProperty({
    type: String,
    required: false,
    description: 'Type of entity',
    example: ContactTypeEnum.CLIENT || ContactTypeEnum.VENDOR,
  })
  @IsNotEmpty()
  @IsEnum(ContactTypeEnum)
  contactType: ContactTypeEnum;

  @ApiProperty({
    type: Number,
    required: true,
    description: 'Contact Id',
    example: 1,
  })
  @IsNotEmpty()
  @IsNumber()
  contactId: number;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Email',
    example: 'a@a.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Contact Name',
    example: 'Jone Doe',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'skype',
    example: '',
  })
  @IsOptional()
  @IsString()
  skype?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'phone',
    example: '+201030352710',
  })
  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'gender',
    example: Gender.MALE || Gender.FEMALE,
  })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Notes',
    example: '',
  })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiProperty({
    type: Boolean,
    required: false,
    description: 'active',
    example: true,
  })
  @IsBoolean()
  @IsOptional()
  active: boolean;

  @ApiProperty({
    type: String,
    required: false,
    description: 'position',
    example: 'PM',
  })
  @IsString()
  @IsOptional()
  postiton?: string;
}
