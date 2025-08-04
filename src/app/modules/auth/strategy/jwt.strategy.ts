import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PayloadDto } from '../dtos/payload.dto';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { AuthService } from '../auth.service';
import { EnvService } from 'src/app/shared/config/env/services/env.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly envService: EnvService,
    private readonly authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: any) => request?.cookies?.['rabbit'],
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      secretOrKey: envService.getTokensConfig().accessTokenSecret,
    });
  }

  async validate(payload: PayloadDto): Promise<CurrentUserDto> {
    const user = await this.authService.validateUserToken(payload);
    return {
      ...payload,
      ...user,
    };
  }
}
