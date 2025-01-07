import { forwardRef, Module, OnModuleInit } from '@nestjs/common';
import { VendorService } from './vendor.service';
import { VendorController } from './vendor.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { VendorEntity } from './entities/vendor.entity';
import { VendorRepository } from './repositories/vendor.repository';
import { UserModule } from '../user/user.module';
import { ContactModule } from '../setting/contact/contact.module';
import { TestCertificateEntity } from './entities/test-certificate.entity';
import { TestCertificateRepository } from './repositories/test-certificate.repository';
import { EducationEntity } from './entities/education.entity';
import { EducationRepository } from './repositories/education.repository';
import { FieldEntity } from './entities/field.entity';
import { FieldRepository } from './repositories/field.repository';
import { EducationService } from './services/education.service';
import { FieldService } from './services/field.service';
import { LookupModule } from '../setting/lookup/lookup.module';
import { EducationController } from './controllers/education.controller';
import { FieldController } from './controllers/field.controller';
import { VendorToolController } from './controllers/vendor-tool.controller';
import { VendorToolRepository } from './repositories/vendor-tool.repository';
import { VendorToolService } from './services/vendor-tool.service';
import { VendorToolEntity } from './entities/vendor-tool.entity';
import { CustomFieldsService } from '../setting/custom-fields/custom-fields.service';
import { CustomFieldsModule } from '../setting/custom-fields/custom-fields.module';
import { CustomFieldsRepository } from '../setting/custom-fields/repositories/custom-fields.repository';
import { VendorPaymentMethod } from './entities/vendor-payment-method.entity';
import { PaymentMethodModule } from '../finance/payment-method/payment-method.module';

@Module({
  imports: [
    SequelizeModule.forFeature([
      VendorEntity,
      TestCertificateEntity,
      EducationEntity,
      FieldEntity,
      VendorToolEntity,
      VendorPaymentMethod,
    ]),
    CustomFieldsModule,
    UserModule,
    forwardRef(() => ContactModule),
    LookupModule,
    PaymentMethodModule,
  ],
  controllers: [
    VendorController,
    EducationController,
    FieldController,
    VendorToolController,
  ],
  providers: [
    VendorService,
    VendorRepository,
    TestCertificateRepository,
    EducationRepository,
    FieldRepository,
    EducationService,
    FieldService,
    VendorToolRepository,
    VendorToolService,
    CustomFieldsService,
    VendorRepository,
  ],
  exports: [VendorService, VendorRepository],
})
export class VendorModule implements OnModuleInit {
  onModuleInit() {
    VendorEntity.associate();
  }
}
