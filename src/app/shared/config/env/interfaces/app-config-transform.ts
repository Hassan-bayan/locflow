import { EnvironmentEnum } from '../enums';
import {
  AppConfig,
  RedisConfig,
  ServerConfig,
  SqlDBConfig,
  TokensConfig,
} from './app-config.interface';

export default (): AppConfig =>
  ({
    server: {
      host: process.env.HOST,
      port: +process.env.PORT,
      env: process.env.NODE_ENV as EnvironmentEnum,
    } as ServerConfig,
    sql: {
      port: +process.env.DB_PORT,
      host: process.env.DB_HOST,
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      tableName: process.env.DB_NAME,
      dbName: process.env.DB_NAME,
    } as SqlDBConfig,
    redis: {
      port: +process.env.REDIS_PORT,
      host: process.env.REDIS_HOST,
      password: process.env.REDIS_PASSWORD,
    } as RedisConfig,
    tokens: {
      accessTokenSecret: process.env.ACCESS_TOKEN_SECRET,
      accessTokenExpiresAfterSeconds:
        +process.env.ACCESS_TOKEN_EXPIRES_AFTER_SECONDS,
      refreshTokenExpiresAfterSeconds:
        +process.env.REFRESH_TOKEN_EXPIRES_AFTER_SECONDS,
      refreshTokenSecret: process.env.REFRESH_TOKEN_SECRET,
    } as TokensConfig,
  }) as AppConfig;
