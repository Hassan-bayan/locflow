import { Global, Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EnvService } from '../env/services/env.service';
import { getDatabaseConfig } from './database.config';
import { createNamespace } from 'cls-hooked';
import { Sequelize } from 'sequelize-typescript';
import { SequelizeModule } from '@nestjs/sequelize';

const namespace = createNamespace('sequelize-transaction');
Sequelize.useCLS(namespace);

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService, EnvService],
      useFactory: async (
        configService: ConfigService,
        envService: EnvService,
      ) => getDatabaseConfig(envService),
    }),
  ],
  providers: [EnvService],
  exports: [EnvService],
})
export class DbModule implements OnApplicationBootstrap {
  constructor(private readonly envService: EnvService) {}

  async onApplicationBootstrap(): Promise<void> {
    const sequelizeConfig = getDatabaseConfig(this.envService);
    const sequelize = new Sequelize(sequelizeConfig);

    try {
      await sequelize.authenticate();

      await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

      const { host, port, database } = sequelizeConfig;
      console.log(
        `[PostgreSQL] The connection with "${database}" at "${host}:${port}" is done successfully!`,
      );
    } catch (error) {
      if (error.parent) {
        const { code, syscall, address, port } = error.parent;
        console.error(
          `[PostgreSQL] Failed to connect to the database. Error: ${code} (${syscall}) ${address}:${port}!`,
        );
      } else {
        console.error(
          `[PostgreSQL] Failed to connect to the database. Error: ${error.message}`,
        );
      }
      console.log('============================================');
      console.log(error);
      console.log('============================================');
    }
  }
}
