import {
  BadRequestException,
  HttpException,
  Injectable,
  NotFoundException,
  StreamableFile,
} from '@nestjs/common';
import { BaseService } from 'src/app/shared/classes/base-service';
import { FileRepository } from '../repositories/file.repository';
import { promisify } from 'util';
import { pipeline } from 'stream';
import axios from 'axios';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { createWriteStream } from 'fs';
import { basename, join } from 'path';
import { FolderService } from './folder.service';
import { UploadFileFromUrl } from '../dtos/upload-file-url.dto';
import { Sequelize } from 'sequelize-typescript';
import * as fs from 'fs/promises';
import { createReadStream } from 'fs';
import { FileUtil } from '../utils/file.util';
import { Response } from 'express';

const pipelineAsync = promisify(pipeline);
@Injectable()
export class FileService extends BaseService {
  private readonly rootUrl = join(process.cwd(), 'uploads');
  constructor(
    private readonly fileRepository: FileRepository,
    private readonly folderService: FolderService,
    private readonly sequelize: Sequelize,
  ) {
    super(fileRepository);
  }

  private async getFileInfo(uuid: string) {
    try {
      const file = await this.fileRepository.findOneBy(
        {
          uuid,
        },
        { relations: [{ association: 'folder' }] },
      );
      if (!file) {
        throw new NotFoundException('File not found');
      }

      const folder = file.folder.path;
      const filePath = `${this.rootUrl}${folder}/${file.name}`;
      await fs.access(filePath);

      return { filePath, name: file.name, size: file.size };
    } catch (error) {
      throw new NotFoundException('File not found');
    }
  }

  async uploadFilefromUrl(
    currentUser: CurrentUserDto,
    uploadFileFromUrl: UploadFileFromUrl,
  ) {
    try {
      const { folderId, url } = uploadFileFromUrl;
      const { userId, tenantId } = currentUser;
      const response = await axios({
        url,
        method: 'GET',
        responseType: 'stream',
      });
      const folder = await this.folderService.findOneById(
        currentUser,
        folderId,
      );
      const fileName = `${Date.now()}_${basename(url).trim()}`;
      const folderPath = await this.checkFolderExists(folder.path);
      const filePath = join(folderPath, fileName);

      await pipelineAsync(response.data, createWriteStream(filePath));

      const { size } = await fs.stat(filePath);

      const mimeType = response.headers['content-type'];

      return await this.fileRepository.create({
        mimeType,
        size,
        createdById: userId,
        name: fileName,
        folderId,
        tenantId,
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new NotFoundException('Failed to access resource');
    }
  }

  async uploadFiles(
    currentUser: CurrentUserDto,
    files: Express.Multer.File[],
    folderId: number,
  ) {
    const { tenantId, userId } = currentUser;
    if (!files) {
      throw new BadRequestException('Files is required');
    }
    // check folder if exsists
    const folder = await this.folderService.findOneById(currentUser, folderId);
    // check folder path
    const folderPath = await this.checkFolderExists(folder.path);
    const filesEntity = [];
    await Promise.all(
      files.map(async (file) => {
        const fileName = `${Date.now()}_${file.originalname.replace(' ', '').trim()}`;
        const newFilePath = join(folderPath, fileName);
        await fs.writeFile(newFilePath, file.buffer);

        filesEntity.push({
          createdById: userId,
          tenantId,
          name: fileName,
          folderId,
          size: file.size,
          mimeType: file.mimetype,
        });
      }),
    );

    await this.fileRepository.bulkCreate(filesEntity);
  }

  async downloadFileStream(uuid: string, res: Response) {
    const { filePath, name } = await this.getFileInfo(uuid);
    const file = createReadStream(filePath);
    const fileStream = new StreamableFile(file);
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
    });

    fileStream.getStream().pipe(res);
  }

  async downloadFile(uuid: string, res: Response) {
    const { filePath, name } = await this.getFileInfo(uuid);
    const file = await fs.readFile(filePath);
    res.set({
      'Content-Type': 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Content-Length': file.length,
    });
    res.send(file);
  }

  async forceDelete(user: CurrentUserDto, uuid: string): Promise<void> {
    return await this.sequelize.transaction(async () => {
      const { tenantId } = user;
      const checkFile = await this.fileRepository.findOneBy(
        {
          tenantId,
          uuid,
        },
        { softDelete: true, relations: [{ association: 'folder' }] },
      );

      if (!checkFile) {
        throw new NotFoundException('File not found');
      }

      const folderPath = join(this.rootUrl, checkFile.folder.path);
      const fileName = checkFile.name;

      const filePath = join(folderPath, fileName);
      const checkFileIfExsistsFs = await FileUtil.isExists(filePath);
      if (checkFileIfExsistsFs) {
        await fs.unlink(filePath);
      }

      const file = await this.fileRepository.forceDelete({
        uuid,
        tenantId,
      });

      if (!file) {
        throw new NotFoundException('File not found');
      }
    });
  }

  private async checkFolderExists(path: string) {
    const folderPath = join(this.rootUrl, path);
    await fs.mkdir(folderPath, { recursive: true });
    return folderPath;
  }
}
