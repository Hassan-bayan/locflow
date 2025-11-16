import {
  IsNotEmpty,
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  IsEnum,
  IsNumber,
  Validate,
  Min,
  Max
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { AssignRoleDto } from './assign-role.dto';
import { Gender } from '../../../../app/shared/enums/gender.enum';
import { TenantIdAllowedForRolesConstraint } from './tenantId-allowed-for-roles.dto';

export class CreateUserDto extends AssignRoleDto {
  @ApiProperty({
    type: String,
    required: false,
    description: 'first name',
    example: 'John',
  })
  @IsOptional()
  @IsString()
  readonly firstName: string;

  @ApiProperty({
    type: String,
    required: false,
    description: 'last name',
    example: 'Doe',
  })
  @IsOptional()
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

  @IsOptional()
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

  @IsOptional()
  @IsNumber()
  // @Validate(TenantIdAllowedForRolesConstraint)
  tenantId?: number;

  @ApiProperty({
    type: Number,
    required: false,
    description: 'Margin percentage',
    example: 10,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  readonly margin?: number;

}
