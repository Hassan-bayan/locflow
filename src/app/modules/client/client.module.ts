import { Module, OnModuleInit, forwardRef } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { ClientService } from './services/client.service';
import { ClientController } from './controllers/client.controller';
import { ClientRepository } from './repositories/client.repository';
import { UserModule } from '../user/user.module';
import { CurrencyModule } from '../setting/currency/currency.module';
import { LookupModule } from '../setting/lookup/lookup.module';
import { ContactModule } from '../setting/contact/contact.module';
import { ClientEntity } from './entities/client.entity';
import { ClientOfficeEntity } from './entities/client-office.entity';
import { ClientOfficeRepository } from './repositories/client-office.repository';
import { ClientOfficeService } from './services/client-office.service';
import { ClientOfficeController } from './controllers/client-office.controller';
import { AddOnesEntity } from '../../../app/shared/entities/addOnes.entity';
import { AddOnesService } from '../../../app/shared/utils/addOnesService';
import { AttrValuesEntity } from '../../../app/shared/entities/attributeValues.entity';
import { CustomFieldsService } from '../setting/custom-fields/custom-fields.service';
import { CustomFieldsModule } from '../setting/custom-fields/custom-fields.module';
import { WWCRepository } from './repositories/wwc.repository';
import { WWCEntity } from './entities/wwc-entity';
import { ClientToolEntity } from './entities/client-tool-entity';

@Module({
  imports: [
    SequelizeModule.forFeature([
      ClientEntity,
      ClientOfficeEntity,
      AddOnesEntity,
      AttrValuesEntity,
      WWCEntity,
      ClientToolEntity
    ]),
    LookupModule,
    UserModule,
    CurrencyModule,
    CustomFieldsModule,
    forwardRef(() => ContactModule),
  ],
  controllers: [ClientController, ClientOfficeController],
  providers: [
    ClientService,
    ClientRepository,
    ClientOfficeRepository,
    ClientOfficeService,
    AddOnesService,
    CustomFieldsService,
    WWCRepository
  ],
  exports: [
    ClientService,
    ClientRepository,
    ClientOfficeRepository,
    ClientOfficeService,
  ],
})
export class ClientModule implements OnModuleInit {
  onModuleInit() {
    ClientEntity.associate();
    AddOnesEntity.associate();
  }
}
