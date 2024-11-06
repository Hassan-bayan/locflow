import { Injectable } from '@nestjs/common';
import { ContactEntity } from './entities/contact.entity';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { InjectModel } from '@nestjs/sequelize';

@Injectable()
export class ContactRepository extends BaseRepository<ContactEntity> {
  constructor(
    @InjectModel(ContactEntity)
    private readonly contactModel: typeof ContactEntity,
  ) {
    super(contactModel);
  }
}
