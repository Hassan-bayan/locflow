import { Module } from '@nestjs/common';
import { UserRepository } from './repositories/user.repository';
import { RoleRepository } from './repositories/role.repository';
import { PermissionRepository } from './repositories/permission.repository';
import { RoleService } from './services/role.service';
import { RoleController } from './controllers/role.controller';
import { UserService } from './services/user.service';
import { UserController } from './controllers/user.controller';
import { PermissionController } from './controllers/permission.controller';
import { PermissionService } from './services/permission.service';
import { SequelizeModule } from '@nestjs/sequelize';
import { UserEntity } from './entities/user.entity';
import { RoleEntity } from './entities/role.entity';
import { PermissionEntity } from './entities/permission.entity';
import { ProjectUserEntity } from './entities/project-users.entity';
import { JobUserEntity } from './entities/job-users-entity';
import { TaskUserEntity } from './entities/task-users-entity';

@Module({
  imports: [
    SequelizeModule.forFeature([
      UserEntity,
      RoleEntity,
      PermissionEntity,
      ProjectUserEntity,
      JobUserEntity,
      TaskUserEntity,
    ]),
  ],
  providers: [
    UserRepository,
    RoleRepository,
    PermissionRepository,
    PermissionService,
    UserService,
    RoleService,
  ],
  controllers: [UserController, RoleController, PermissionController],
  exports: [UserRepository, RoleRepository, PermissionRepository, UserService],
})
export class UserModule {}
