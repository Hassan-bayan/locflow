import { forwardRef, Module, OnModuleInit } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ProjectEntity } from './entities/project.entity';
import { ProjectRepository } from './repositories/project.repository';
import { ProjectService } from './services/project.service';
import { UserModule } from '../user/user.module';
import { LookupModule } from '../setting/lookup/lookup.module';
import { LanguageModule } from '../setting/language/language.module';
import { ProjectController } from './controllers/project.controller';
import { ClientModule } from '../client/client.module';
import { JobEntity } from './entities/job.entity';
import { JobController } from './controllers/job.controller';
import { JobService } from './services/jobs.service';
import { JobRepository } from './repositories/job.repository';
import { CalculationUnitModule } from '../setting/calculation-unit/calculation-unit.module';
import { ServiceModule } from '../setting/service/service.module';
import { TaskEntity } from './entities/task.entity';
import { TaskRepository } from './repositories/task.repository';
import { VendorModule } from '../vendor/vendor.module';
import { TaskController } from './controllers/task.controller';
import { TaskService } from './services/task.service';
import { FileManagerModule } from '../file-manager/file-manager.module';
import { AddOnesService } from '../../../app/shared/utils/addOnesService';
import { AddOnesEntity } from '../../../app/shared/entities/addOnes.entity';
import { CustomFieldsModule } from '../setting/custom-fields/custom-fields.module';
import { TaskFileEntity } from './entities/task-files.entity';
import { LETaskTeamMemberEntity } from './entities/le-team-task-.entity';
import { UserEntity } from '../user/entities/user.entity';
import { TaskUserEntity } from '../user/entities/task-users-entity';
import { NotificationGateway } from './services/notification-gateway';
import { CurrencyModule } from '../setting/currency/currency.module';
import { TaskStatusTemplateEntity } from './entities/task-status.entity';
import { ProjectTaskStatusEntity } from './entities/project-task-status.entity';
import { JobLookupEntity } from './entities/job-lookup.entity';
import { PurchaseOrderService } from '../finance/purchase-order/purchase-order.service';
import { PurchaseOrder } from '../finance/purchase-order/entities/purchase-order.entity';
import { PurchaseOrderRepository } from '../finance/purchase-order/repositories/payment-method.repository';
import { PurchaseOrderJobEntity } from '../finance/purchase-order/entities/purchase-order-job.entity';
import { PurchaseOrderModule } from '../finance/purchase-order/purchase-order.module';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    SequelizeModule.forFeature([
      ProjectEntity,
      JobEntity,
      TaskEntity,
      TaskStatusTemplateEntity,
      TaskFileEntity,
      LETaskTeamMemberEntity,
      UserEntity,
      ProjectTaskStatusEntity,
      TaskUserEntity, JobLookupEntity, PurchaseOrder, PurchaseOrderJobEntity
    ]),
    UserModule,
    LookupModule,
    LanguageModule,
    ClientModule,
    CalculationUnitModule,
    ServiceModule,
    VendorModule,
    FileManagerModule,
    CustomFieldsModule,
    CurrencyModule,
    forwardRef(() => PurchaseOrderModule),
  ],
  controllers: [ProjectController, JobController, TaskController],
  providers: [
    ProjectRepository,
    ProjectService,
    JobService,
    JobRepository,
    TaskRepository,
    TaskService,
    AddOnesService,
    NotificationGateway,
    PurchaseOrderService,
    PurchaseOrderRepository
  ],
  exports: [ProjectService, JobService],
})
export class ProjectModule implements OnModuleInit {
  onModuleInit() {
    ProjectEntity.associate();
    AddOnesEntity.associate();
  }
}
