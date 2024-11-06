import { forwardRef, Module } from '@nestjs/common';
import { ClientService } from './services/client.service';
import { ClientController } from './controllers/client.controller';
import { ClientRepository } from './repositories/client.repository';
import { UserModule } from '../user/user.module';
import { CurrencyModule } from '../setting/currency/currency.module';
import { LookupModule } from '../setting/lookup/lookup.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { ClientEntity } from './entities/client.entity';
import { ContactModule } from '../setting/contact/contact.module';
import { ClientOfficeEntity } from './entities/client-office.entity';
import { ClientOfficeRepository } from './repositories/client-office.repository';
import { ClientOfficeService } from './services/client-office.service';
import { ClientOfficeController } from './controllers/client-office.controller';

@Module({
  imports: [
    SequelizeModule.forFeature([ClientEntity, ClientOfficeEntity]),
    LookupModule,
    UserModule,
    CurrencyModule,
    forwardRef(() => ContactModule),
  ],
  controllers: [ClientController, ClientOfficeController],
  providers: [
    ClientService,
    ClientRepository,
    ClientOfficeRepository,
    ClientOfficeService,
  ],
  exports: [
    ClientService,
    ClientRepository,
    ClientOfficeRepository,
    ClientOfficeService,
  ],
})
export class ClientModule {}
