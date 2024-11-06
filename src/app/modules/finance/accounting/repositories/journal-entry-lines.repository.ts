import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { JournalEntryLinesEntity } from '../entities';
import { BaseRepository } from 'src/app/shared/classes/base-repository';
import { Op } from 'sequelize';

@Injectable()
export class JournalEntryLinesRepository extends BaseRepository<JournalEntryLinesEntity> {
  constructor(
    @InjectModel(JournalEntryLinesEntity)
    private readonly journalEntryLinesModel: typeof JournalEntryLinesEntity,
  ) {
    super(journalEntryLinesModel);
  }

  // delete lines
  async deleteLines(uuids: string[]) {
    return await this.journalEntryLinesModel.destroy({
      force: true,
      where: {
        uuid: {
          [Op.in]: uuids,
        },
      },
    });
  }
}
