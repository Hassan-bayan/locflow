import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize,
  IsNotEmpty,
  IsArray,
  IsString,
  IsOptional,
  IsNumber,
} from 'class-validator';

export class AssignRoleDto {
  @ApiProperty({
    type: Number,
    required: true,
    description: 'Role ID',
    example: 1,
  })
  @IsNumber()
  @IsNotEmpty()
  roleId: number;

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
