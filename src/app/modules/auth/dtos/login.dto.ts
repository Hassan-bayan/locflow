import { ApiProperty } from "@nestjs/swagger";
import { IsEmail, IsNotEmpty, IsString } from "class-validator";

export class LoginDto {
    @ApiProperty({
        type: String,
        required: true,
        description: 'Email',
        example: 'example@example.com',
    })
    @IsEmail()
    email: string;

    @ApiProperty({
        type: String,
        required: true,
    })
    @IsString({ message: 'Password must be a string' })
    @IsString()
    password: string;
}

export class RefreshTokenDto {
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}