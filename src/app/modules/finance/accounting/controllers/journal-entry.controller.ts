import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Put,
  Delete,
} from '@nestjs/common';
import { JournalEntryService } from '../services/journal-entry.service';
import { CreateJournalEntryDto, UpdateJournalEntryDto } from '../dtos';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';

@Controller('journal-entries')
export class JournalEntryController {
  constructor(private readonly journalEntryService: JournalEntryService) {}

  @Get()
  async getAllJournalEntries(
    @GetUser('tenantId') user: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.journalEntryService.getAllJournalEntries(
      user,
      paginationDto,
    );
  }

  @Post()
  async createJournalEntry(
    @GetUser() user: CurrentUserDto,
    @Body() createJournalEntryDto: CreateJournalEntryDto,
  ) {
    return await this.journalEntryService.createJournalEntry(
      user,
      createJournalEntryDto,
    );
  }

  @Get(':uuid')
  async findJournalEntryByUuid(
    @GetUser('tenantId') user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.journalEntryService.findJournalEntryByUuid(user, uuid);
  }

  @Put(':uuid')
  async updateJournalEntry(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateJournalEntryDto: UpdateJournalEntryDto,
  ) {
    return await this.journalEntryService.updateJournalEntry(
      user,
      uuid,
      updateJournalEntryDto,
    );
  }

  @Delete(':uuid')
  async deleteJournalEntry(
    @GetUser() user: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.journalEntryService.delete(user, uuid);
  }

  // @Delete(':uuid/line/:lineUuid')
  // async deleteJournalEntryLine(
  //   @GetUser() user: CurrentUserDto,
  //   @Param('uuid') uuid: string,
  //   @Param('lineUuid') lineUuid: string,
  // ) {
  //   await this.journalEntryService.deleteJournalEntryLine(user, uuid, lineUuid);
  // }
}
