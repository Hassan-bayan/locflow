import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { LocalStrategy } from './strategy/local.strategy';
import { JwtStrategy } from './strategy/jwt.strategy';
import { EnvService } from 'src/app/shared/config/env/services/env.service';
import { TenantModule } from '../tenant/tenant.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [EnvService],
      useFactory: (envService: EnvService) => ({
        secret: envService.getTokensConfig().accessTokenSecret,
        signOptions: {
          expiresIn:
            envService.getTokensConfig().accessTokenExpiresAfterSeconds,
        },
      }),
    }),
    UserModule,
    TenantModule,
  ],
  providers: [AuthService, LocalStrategy, JwtStrategy],
  controllers: [AuthController],
})
export class AuthModule {}
