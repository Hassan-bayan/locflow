import {
  IsArray,
  IsOptional,
  IsBoolean,
  IsInt,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

class UserWithRoleDto {
  @IsInt()
  userId: number;

  @IsOptional()
  @IsString()
  role?: string;
}

export class UpdateProjectUsersDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UserWithRoleDto)
  users: UserWithRoleDto[];

  @IsOptional()
  @IsBoolean()
  propagate?: boolean;
}
