import { Module } from '@nestjs/common';
import { CustomFieldsService } from './custom-fields.service';
import { CustomFieldsController } from './custom-fields.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { CustomFieldEntity } from 'src/app/shared/entities/customFields.entity';
import { CustomFieldsRepository } from './repositories/custom-fields.repository';
import { CustomFieldValueEntity } from './entities/custom-field-value.entity';

@Module({
  imports: [
    SequelizeModule.forFeature([CustomFieldEntity, CustomFieldValueEntity]),
  ],
  controllers: [CustomFieldsController],
  providers: [CustomFieldsService, CustomFieldsRepository],
  exports: [CustomFieldsService, CustomFieldsRepository],
})
export class CustomFieldsModule {}
