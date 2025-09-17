import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { AuthService } from './auth.service';
import { Response } from 'express';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { ApiTags } from '@nestjs/swagger';
import { Public } from 'src/app/shared/decorators/public.decorator';
import { getCookieOptions } from 'src/app/shared/utils/cookie.util';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { LoginDto, RefreshTokenDto } from './dtos/login.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  private handleAuthResposne(response: Response, payload: any) {
    response.cookie('rabbit', payload, getCookieOptions());
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  async login(@Body() loginDto: LoginDto, @Res({ passthrough: true }) response: Response,
  ) {
    const data = await this.authService.login(loginDto);
    this.handleAuthResposne(response, data.token);
    return data;
  }

  @Post('refreshToken')
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    return await this.authService.refreshToken(refreshTokenDto);
  }

  @Post('ws-token')
  async wsToken(@Body() user: { userUuid: string; tenantId: number }) {
    return await this.authService.generateWsAuthToken(user);
  }
}
