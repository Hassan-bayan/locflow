import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { FileManagerService } from './services/file-manager.service';
import { FileManagerController } from './controllers/file-manager.controller';
import { FolderRepository } from './repositories/folder.repository';
import { SequelizeModule } from '@nestjs/sequelize';
import { FolderEntity } from './entities/folder.entity';
import { FolderController } from './controllers/folder.controller';
import { FolderService } from './services/folder.service';
import { FileEntity } from './entities/file.entity';
import { FileRepository } from './repositories/file.repository';
import { FileController } from './controllers/file.controller';
import { FileService } from './services/file.service';
import { FileUtil } from './utils/file.util';
import { join } from 'path';

@Module({
  imports: [SequelizeModule.forFeature([FolderEntity, FileEntity])],
  controllers: [FileManagerController, FolderController, FileController],
  providers: [
    FileManagerService,
    FolderRepository,
    FolderService,
    FileRepository,
    FileService,
  ],
  exports: [FolderService, FolderRepository],
})
export class FileManagerModule implements OnApplicationBootstrap {
  async onApplicationBootstrap(): Promise<void> {
    const rootPath = join(process.cwd(), 'uploads');
    await FileUtil.createFolder(rootPath);
  }
}
