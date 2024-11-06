import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { EnvService } from '../env/services/env.service';

export const getDatabaseConfig = (
  envService: EnvService,
): SequelizeModuleOptions => {
  const dbConfig = envService.getSqlDBConfig();

  return {
    dialect: 'postgres',
    host: dbConfig.host,
    port: dbConfig.port,
    username: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.dbName,
    autoLoadModels: true,
    synchronize: !envService.isProdOrStagingEnv(),
    logging: envService.isProdOrStagingEnv(),
    dialectOptions: {
      connectTimeout: 60000,
    },
    retry: {
      match: [
        /ConnectionError/,
        /SequelizeConnectionError/,
        /SequelizeHostNotReachableError/,
        /SequelizeConnectionRefusedError/,
        /SequelizeAccessDeniedError/,
        /SequelizeDatabaseError/,
      ],
      max: 1,
    },
  };
};
