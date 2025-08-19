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
import { VendorPaymentMethod } from './entities/vendor-payment-method.entity';
import { PaymentMethodModule } from '../finance/payment-method/payment-method.module';
import { VendorPaymentMethodController } from './controllers/vendor-payment-method.controller';
import { VendorPaymentMethodService } from './services/vendor-payment-method.service';
import { VendorPaymentMethodRepository } from './repositories/vendor-payment-method.repository';
import { VendorRatingController } from './controllers/rating.controller';
import { VendorRatingService } from './services/rating.service';
import { VendorRatingRepository } from './repositories/rating.repository';
import { VendorRating } from './entities/vendor-rating.entity';
import { VendorQuotationController } from './controllers/vendor-quotation.controller';
import { VendorQuotationEntity } from './entities/vendor-quotation.entity';
import { VendorQuotationService } from './services/vendor-quotation.service';
import { AvailabilityController } from './controllers/availabilty.controller';
import { AvailabilityService } from './services/availability.service';
import { AvailabilityRepository } from './repositories/availability.repository';
import { Availability } from './entities/availability.entity';

@Module({
  imports: [
    SequelizeModule.forFeature([
      VendorEntity,
      TestCertificateEntity,
      EducationEntity,
      FieldEntity,
      VendorToolEntity,
      VendorPaymentMethod,
      VendorRating,
      VendorQuotationEntity,
      Availability,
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
    VendorPaymentMethodController,
    VendorRatingController,
    VendorQuotationController,
    AvailabilityController,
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
    VendorPaymentMethodRepository,
    VendorPaymentMethodService,
    VendorRatingRepository,
    VendorRatingService,
    VendorQuotationService,
    AvailabilityService,
    AvailabilityRepository,
  ],
  exports: [VendorService, VendorRepository],
})
export class VendorModule implements OnModuleInit {
  onModuleInit() {
    VendorEntity.associate();
  }
}
