import {
  CreateJournalEntryDto,
  CreateJournalEntryLineDto,
  UpdateJournalEntryDto,
  UpdateJournalEntryLineDto,
} from '../dtos';
import { JournalEntryRepository } from '../repositories/journal-entry.repository';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { BaseService } from 'src/app/shared/classes/base-service';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import {
  AccountRepository,
  JournalEntryLinesRepository,
} from '../repositories';
import { Sequelize } from 'sequelize-typescript';
import { JournalEntryLinesEntity } from '../entities';

@Injectable()
export class JournalEntryService extends BaseService {
  constructor(
    private readonly journalEntryRepository: JournalEntryRepository,
    private readonly journalEntryLinesRepository: JournalEntryLinesRepository,
    private readonly accountRepository: AccountRepository,
    private readonly sequelize: Sequelize,
  ) {
    super(journalEntryRepository);
  }

  private async validate(currentUser: CurrentUserDto, journalEntryDto: any) {
    const { tenantId } = currentUser;
    const { lines } = journalEntryDto;

    if (lines && lines.length > 0) {
      const totalDebit = lines.reduce((sum, line) => sum + line.debit, 0);
      const totalCredit = lines.reduce((sum, line) => sum + line.credit, 0);

      if (totalDebit !== totalCredit) {
        throw new BadRequestException('Total debits must equal total credits');
      }
      const accountIds = lines.map((line) => line.accountId);
      const checkAccounts =
        await this.accountRepository.findListAccountsByInIds(
          tenantId,
          accountIds,
        );
      const checkAccountsIds = checkAccounts.map((opt: any) =>
        parseInt(opt.id),
      );

      const notFoundedIds = accountIds.filter(
        (id) => !checkAccountsIds.includes(id),
      );
      if (notFoundedIds.length > 0) {
        throw new NotFoundException(
          `Accounts with ids: ${notFoundedIds.toString()} not found`,
        );
      }
    }
  }

  private async createJournalEntryLine(
    journalEntryId: number,
    lines: CreateJournalEntryLineDto[],
  ) {
    const journalEntryLines = [];

    lines.forEach((line) => {
      if (line.credit > 0) {
        journalEntryLines.push({
          accountId: line.accountId,
          comment: line.comment,
          credit: line.credit,
          journalEntryId: journalEntryId,
        });
      }

      if (line.debit > 0) {
        journalEntryLines.push({
          accountId: line.accountId,
          comment: line.comment,
          debit: line.debit,
          journalEntryId: journalEntryId,
        });
      }
    });
    if (journalEntryLines.length < 1) {
      throw new BadRequestException('Debit and credit amounts do not match');
    }
    await this.journalEntryLinesRepository.bulkCreate(journalEntryLines);
  }

  private async updateJournalEntryLine(
    journalEntryId: number,
    lines: UpdateJournalEntryLineDto[],
  ) {
    // update journal entries lines
    const journalEntryLines = [];
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      // check if it new JEL or not
      if (line?.uuid) {
        const checkJournalEntryLine =
          await this.journalEntryLinesRepository.findOneBy(
            {
              uuid: line.uuid,
              journalEntryId: journalEntryId,
            },
            { tracking: true },
          );

        if (!checkJournalEntryLine) {
          throw new NotFoundException(
            `Line entry with id: ${line.uuid} not found`,
          );
        }

        if (line.credit > 0 || line.debit > 0) {
          if (line.debit > 0) {
            Object.assign(checkJournalEntryLine, {
              accountId: line.accountId,
              comment: line.comment,
              debit: line.debit,
              credit: 0,
              journalEntryId: journalEntryId,
            });
          }

          if (line.credit > 0 && line.debit <= 0) {
            Object.assign(checkJournalEntryLine, {
              accountId: line.accountId,
              comment: line.comment,
              debit: 0,
              credit: line.credit,
              journalEntryId: journalEntryId,
            });
          }

          if (line.debit > 0 && line.credit > 0) {
            journalEntryLines.push({
              accountId: line.accountId,
              comment: line.comment,
              debit: 0,
              credit: line.credit,
              journalEntryId: journalEntryId,
            });
          }
          await this.journalEntryLinesRepository.save(checkJournalEntryLine);
        }
      } else {
        // If newly added JE line by user
        if (line.credit && line.credit > 0) {
          journalEntryLines.push({
            accountId: line.accountId,
            comment: line.comment,
            credit: line.credit,
            journalEntryId: journalEntryId,
          });
        }
        if (line.debit && line.debit > 0) {
          journalEntryLines.push({
            accountId: line.accountId,
            comment: line.comment,
            debit: line.debit,
            journalEntryId: journalEntryId,
          });
        }
      }
    }

    if (journalEntryLines.length > 1) {
      await this.journalEntryLinesRepository.bulkCreate(journalEntryLines);
    }
  }

  private async deleteJournalEntryLine(
    deletedLines: UpdateJournalEntryLineDto[],
  ) {
    if (deletedLines?.length > 0) {
      const linesUuids = deletedLines?.map(({ uuid }) => uuid);
      await this.journalEntryLinesRepository.deleteLines(linesUuids);
    }
  }

  private async generateReferenceNumber(tenantId: number): Promise<string> {
    let referenceNumber: string;
    let isUnique = false;

    while (!isUnique) {
      const count = await this.journalEntryRepository.count({ tenantId });
      const nextReferenceNumber = count + 1;
      referenceNumber = `JE-${String(nextReferenceNumber).padStart(3, '0')}`;

      const existingEntry = await this.journalEntryRepository.findOne({
        referenceNumber,
      });
      if (!existingEntry) {
        isUnique = true;
      }
    }

    return referenceNumber;
  }

  public async createJournalEntry(
    currentUser: CurrentUserDto,
    createJournalEntryDto: CreateJournalEntryDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const { tenantId, userId } = currentUser;
      const { date, description, lines } = createJournalEntryDto;
      await this.validate(currentUser, createJournalEntryDto);
      const referenceNumber = await this.generateReferenceNumber(tenantId);

      const journalEntry = await this.journalEntryRepository.create({
        tenantId,
        referenceNumber,
        date,
        description,
        createdById: userId,
        updatedById: userId,
      });
      await this.createJournalEntryLine(journalEntry.id, lines);
      return journalEntry;
    });
  }

  public async updateJournalEntry(
    currentUser: CurrentUserDto,
    uuid: string,
    updateJournalEntryDto: UpdateJournalEntryDto,
  ) {
    return await this.sequelize.transaction(async () => {
      const { tenantId, userId } = currentUser;
      const { date, description, lines, deletedLines } = updateJournalEntryDto;
      const checkJournalEntry = await this.journalEntryRepository.findOneBy(
        {
          uuid,
          tenantId,
        },
        { tracking: true },
      );

      if (!checkJournalEntry) {
        throw new NotFoundException('Journal entry not found');
      }

      await this.validate(currentUser, updateJournalEntryDto);

      Object.assign(checkJournalEntry, {
        date,
        description,
        updateById: userId,
      });

      const journalEntry =
        await this.journalEntryRepository.save(checkJournalEntry);

      await this.updateJournalEntryLine(checkJournalEntry.id, lines);
      await this.deleteJournalEntryLine(deletedLines);
      return journalEntry;
    });
  }

  public async getAllJournalEntries(
    currentUser: CurrentUserDto,
    paginationDto: PaginationDto,
  ) {
    const { tenantId } = currentUser;
    paginationDto.filters.push({
      field: 'tenantId',
      value: tenantId,
    });

    return await this.journalEntryRepository.findAllJournalEntryBy(
      paginationDto,
    );
  }

  public async findJournalEntryByUuid(
    currentUser: CurrentUserDto,
    uuid: string,
  ) {
    const { tenantId } = currentUser;
    const journalEntry =
      await this.journalEntryRepository.findJournalEntryDetailsByUuid({
        tenantId,
        uuid,
      });
    if (!journalEntry) {
      throw new NotFoundException('Journal entry not found');
    }

    const totalDebit: JournalEntryLinesEntity[] =
      journalEntry.journalEntryLines.reduce(
        (sum, line: JournalEntryLinesEntity) => sum + parseFloat(line.debit),
        0,
      );

    const totalCredit: JournalEntryLinesEntity[] =
      journalEntry.journalEntryLines.reduce(
        (sum, line: JournalEntryLinesEntity) => sum + parseFloat(line.credit),
        0,
      );
    journalEntry['totalDebit'] = totalDebit;
    journalEntry['totalCredit'] = totalCredit;

    return journalEntry;
  }
}
