import { ConfigService } from '@nestjs/config';
import { Injectable } from '@nestjs/common';
import { EnvironmentEnum } from '../enums';
import {
  ServerConfig,
  SqlDBConfig,
  RedisConfig,
  TokensConfig,
} from '../interfaces';

@Injectable()
export class EnvService {
  constructor(private configService: ConfigService) {}

  private get(key: string): string {
    return this.configService.get<string>(key);
  }

  private getNumber(key: string): number {
    return parseInt(this.configService.get<string>(key), 10);
  }

  public getServerConfig(): ServerConfig {
    return {
      host: this.get('HOST'),
      port: this.getNumber('PORT'),
      env: this.get('NODE_ENV') as EnvironmentEnum,
    };
  }

  public getSqlDBConfig(): SqlDBConfig {
    return {
      host: this.get('DB_HOST'),
      port: this.getNumber('DB_PORT'),
      user: this.get('DB_USERNAME'),
      password: this.get('DB_PASSWORD'),
      dbName: this.get('DB_NAME'),
    };
  }

  public getRedisConfig(): RedisConfig {
    return {
      host: this.get('REDIS_HOST'),
      port: this.getNumber('REDIS_PORT'),
      password: this.get('REDIS_PASSWORD'),
    };
  }

  public getTokensConfig(): TokensConfig {
    return {
      accessTokenSecret: this.get('ACCESS_TOKEN_SECRET'),
      accessTokenExpiresAfterSeconds: this.getNumber(
        'ACCESS_TOKEN_EXPIRES_AFTER_SECONDS',
      ),
      refreshTokenSecret: this.get('REFRESH_TOKEN_SECRET'),
      refreshTokenExpiresAfterSeconds: this.getNumber(
        'REFRESH_TOKEN_EXPIRES_AFTER_SECONDS',
      ),
    };
  }

  public isProdOrStagingEnv(): boolean {
    const env = this.get('NODE_ENV') as EnvironmentEnum;
    return (
      env === EnvironmentEnum.PRODUCTION || env === EnvironmentEnum.STAGING
    );
  }

  public isLocalEnv(): boolean {
    const env = this.get('NODE_ENV') as EnvironmentEnum;
    return env === EnvironmentEnum.LOCAL;
  }

  public isProductionEnv(): boolean {
    const env = this.get('NODE_ENV') as EnvironmentEnum;
    return env === EnvironmentEnum.PRODUCTION;
  }
}
