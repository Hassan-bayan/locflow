import {
  IsNotEmpty,
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { Gender } from 'src/app/shared/enums/gender.enum';
import { ApiProperty } from '@nestjs/swagger';
import { AssignRoleDto } from './assign-role.dto';

export class CreateUserDto extends AssignRoleDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'first name',
    example: 'John',
  })
  @IsNotEmpty()
  @IsString()
  readonly firstName: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'last name',
    example: 'Doe',
  })
  @IsNotEmpty()
  @IsString()
  readonly lastName: string;

  @ApiProperty({
    type: String,
    required: true,
    description: 'Email',
    example: 'example@example.com',
  })
  @IsNotEmpty()
  @IsEmail()
  readonly email: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  readonly password: string;

  @IsOptional()
  @IsEnum(Gender)
  readonly gender?: Gender;

  @IsOptional()
  readonly address?: string;

  @IsOptional()
  readonly phone?: string;

  @IsOptional()
  readonly skypeId?: string;
}
