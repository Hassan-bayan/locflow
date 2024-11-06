import { ApiProperty } from '@nestjs/swagger';
import { ArrayMinSize, IsNotEmpty, IsString, IsArray } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({
    type: String,
    required: true,
    description: 'Role name',
    example: 'admin',
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: Array<string>,
    required: true,
    description: 'List of permissions assigned to that role',
    example: ['user.create', 'user.update'],
  })
  // @ArrayMinSize(1)
  @IsArray()
  @IsString({ each: true })
  permissions: string[];
}
