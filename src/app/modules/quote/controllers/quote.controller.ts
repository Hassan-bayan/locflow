import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  Query,
  UseInterceptors,
  UploadedFiles,
  Req,
  Res,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiConsumes } from '@nestjs/swagger';
import { AnyFilesInterceptor } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { GetUser } from 'src/app/shared/decorators/user.decorator';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { QuoteService } from '../services/quote.service';
import { CreateQuoteDto } from '../dtos/create-quote.dto';
import { UpdateQuoteDto } from '../dtos/update-quote.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { CancelQuoteDto } from '../dtos/cancel-quote.dto';
import { ConvertQuoteToJobsDto } from '../dtos/convert-quote-to-jobs.dto';

@ApiTags('quotes')
@Controller('quotes')
export class QuoteController {
  constructor(private readonly quoteService: QuoteService) {}

  @Get()
  async findAll(
    @GetUser() currentUser: CurrentUserDto,
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.quoteService.findAll(currentUser, paginationDto);
  }

  @Post()
  async create(
    @GetUser() currentUser: CurrentUserDto,
    @Body() createQuoteDto: CreateQuoteDto,
  ) {
    return await this.quoteService.create(currentUser, createQuoteDto);
  }

  @Get(':uuid')
  async findOne(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.quoteService.findOneByUuid(currentUser, uuid);
  }

  @Put(':uuid')
  async update(
    @GetUser() currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
    @Body() updateQuoteDto: UpdateQuoteDto,
  ) {
    return await this.quoteService.update(currentUser, uuid, updateQuoteDto);
  }

  @Delete(':uuid')
  async delete(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.quoteService.delete(currentUser, uuid);
  }

  @Put(':uuid/restore')
  async restore(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    return await this.quoteService.restore(currentUser, uuid);
  }

  @Delete(':uuid/force-delete')
  async forceDelete(
    @GetUser('tenantId') currentUser: CurrentUserDto,
    @Param('uuid') uuid: string,
  ) {
    await this.quoteService.forceDelete(currentUser, uuid);
  }

  @Post(':uuid/files')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(AnyFilesInterceptor({ dest: './uploads' }))
  async uploadFiles(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: Request,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('At least one file is required');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    return this.quoteService.uploadFilesToQuote(uuid, user, files, baseUrl);
  }

  @Get(':uuid/files')
  async getQuoteFiles(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
  ) {
    return this.quoteService.getQuoteFiles(uuid, user);
  }

  @Get(':uuid/files/:fileId')
  async downloadFile(
    @Param('uuid') uuid: string,
    @Param('fileId') fileId: number,
    @Res() res: Response,
  ) {
    const file = await this.quoteService.getQuoteFile(uuid, fileId);
    res.redirect(file.attachmentUrl);
  }

  @Delete(':uuid/files/:fileId')
  async deleteFile(
    @Param('uuid') uuid: string,
    @Param('fileId') fileId: number,
    @GetUser() user: CurrentUserDto,
  ) {
    await this.quoteService.deleteQuoteFile(uuid, fileId, user);
    return { message: 'File deleted successfully' };
  }

  @Post(':uuid/convert-to-request')
  async convertToRequest(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
  ) {
    return this.quoteService.convertQuoteToRequest(uuid, user);
  }

  @Post(':uuid/cancel')
  async cancelQuote(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
    @Body() body: CancelQuoteDto,
  ) {
    return this.quoteService.cancelQuote(uuid, user, body);
  }

  @Post(':uuid/convert-to-jobs')
  async convertToJobs(
    @Param('uuid') uuid: string,
    @GetUser() user: CurrentUserDto,
    @Body() convertDto: ConvertQuoteToJobsDto,
  ) {
    return this.quoteService.convertQuoteToJobs(uuid, user, convertDto);
  }
}
