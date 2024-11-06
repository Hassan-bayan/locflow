import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsNotEmpty,
  IsArray,
  IsString,
  IsOptional,
} from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Role name',
    example: 'admin',
  })
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty({
    type: Array<string>,
    required: true,
    description: 'List of permissions assigned to that role',
    example: ['user.create', 'user.update'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  permissions?: string[];
}
