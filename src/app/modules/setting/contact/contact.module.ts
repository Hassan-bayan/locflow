import { forwardRef, Module } from '@nestjs/common';
import { ContactService } from './contact.service';
import { ContactController } from './contact.controller';
import { ContactRepository } from './contact.repository';
import { ClientModule } from '../../client/client.module';
import { SequelizeModule } from '@nestjs/sequelize';
import { ContactEntity } from './entities/contact.entity';
import { VendorModule } from '../../vendor/vendor.module';

@Module({
  imports: [
    SequelizeModule.forFeature([ContactEntity]),
    forwardRef(() => ClientModule),
    forwardRef(() => VendorModule),
  ],
  controllers: [ContactController],
  providers: [ContactService, ContactRepository],
  exports: [ContactService, ContactRepository],
})
export class ContactModule {}
