import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { JournalEntryEntity } from '../entities';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { Attributes, WhereOptions } from 'sequelize';

@Injectable()
export class JournalEntryRepository extends BaseRepository<JournalEntryEntity> {
  constructor(
    @InjectModel(JournalEntryEntity)
    private readonly journalEntryModel: typeof JournalEntryEntity,
  ) {
    super(journalEntryModel);
  }

  async findAllJournalEntryBy(paginationDto: PaginationDto) {
    return await this.findAllBy(paginationDto, {
      relations: [
        { association: 'createdBy', attributes: ['firstName', 'lastName'] },
      ],
    });
  }

  async findJournalEntryDetailsByUuid(
    filters: WhereOptions<Attributes<JournalEntryEntity>>,
  ) {
    const journalEntry = await this.findOneBy(filters, {
      relations: [
        {
          association: 'journalEntryLines',
          include: [
            { association: 'account', attributes: ['id', 'name', 'code'] },
          ],
        },
      ],
    });

    return journalEntry;
  }
}
