import { Module } from '@nestjs/common';
import { CustomFieldsService } from './custom-fields.service';
import { CustomFieldsController } from './custom-fields.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { CustomFieldEntity } from 'src/app/shared/entities/customFields.entity';
import { CustomFieldsRepository } from './repositories/custom-fields.repository';
import { CustomFieldValueEntity } from './entities/custom-field-value.entity';
import { CustomFieldsValueRepository } from './repositories/custom-fields-values.repository';

@Module({
  imports: [
    SequelizeModule.forFeature([CustomFieldEntity, CustomFieldValueEntity]),
  ],
  controllers: [CustomFieldsController],
  providers: [CustomFieldsService, CustomFieldsRepository, CustomFieldsValueRepository],
  exports: [CustomFieldsService, CustomFieldsRepository, CustomFieldsValueRepository],
})
export class CustomFieldsModule {}
