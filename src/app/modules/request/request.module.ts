import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { RequestController } from './controllers/request.controller';
import { RequestService } from './services/request.service';
import { RequestRepository } from './repositories/request.repository';
import { RequestEntity } from './entities/request.entity';
import { RequestFileEntity } from './entities/request-file.entity';
import { UserModule } from '../user/user.module';
import { ClientModule } from '../client/client.module';
import { ProjectModule } from '../project/project.module';
import { SettingModule } from '../setting/setting.module';
import { FileManagerModule } from '../file-manager/file-manager.module';

@Module({
  imports: [
    SequelizeModule.forFeature([RequestEntity, RequestFileEntity]),
    UserModule,
    ClientModule,
    ProjectModule,
    SettingModule,
    FileManagerModule,
  ],
  controllers: [RequestController],
  providers: [RequestService, RequestRepository],
  exports: [RequestService, RequestRepository],
})
export class RequestModule {}
