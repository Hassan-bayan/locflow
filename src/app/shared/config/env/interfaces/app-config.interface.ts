import { EnvironmentEnum } from '../enums';

export interface ServerConfig {
  host: string;
  port: number;
  env: EnvironmentEnum;
}

export interface SqlDBConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  dbName: string;
}

export interface RedisConfig {
  host: string;
  port: number;
  password: string;
}

export interface TokensConfig {
  accessTokenSecret: string;
  accessTokenExpiresAfterSeconds: number;
  refreshTokenSecret: string;
  refreshTokenExpiresAfterSeconds: number;
}

export interface AppConfig {
  server: ServerConfig;
  sql: SqlDBConfig;
  redis: RedisConfig;
  tokens: TokensConfig;
}
