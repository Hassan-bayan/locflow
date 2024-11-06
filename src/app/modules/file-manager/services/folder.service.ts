import { Injectable, NotFoundException } from '@nestjs/common';
import { FolderRepository } from '../repositories/folder.repository';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { CreateFolderDto } from '../dtos/create-folder.dto';
import { mkdir } from 'fs/promises';
import { join } from 'path';
import { BaseService } from 'src/app/shared/classes/base-service';
import { FileUtil } from '../utils/file.util';

@Injectable()
export class FolderService extends BaseService {
  private readonly rootUrl = join(process.cwd(), 'uploads');
  constructor(private readonly folderRepository: FolderRepository) {
    super(folderRepository);
  }

  async createFolder(
    currentUser: CurrentUserDto,
    createFolderDto: CreateFolderDto,
  ) {
    const { tenantId, userId } = currentUser;
    let path = '';
    if (createFolderDto.parentId) {
      const checkParent = await this.folderRepository.findOneBy({
        tenantId,
        id: createFolderDto.parentId,
      });
      if (!checkParent) {
        throw new NotFoundException('Parent folder not found');
      }
      path = checkParent.path;
    }

    if (!createFolderDto.parentId) {
      const parentRoot = await this.getRootFolder(currentUser);
      createFolderDto.parentId = parentRoot.id;
      path = parentRoot.path;
    }

    const slug = createFolderDto.name.replace(' ', '-');
    path += `/${slug}`;
    const folder = await this.folderRepository.create({
      ...createFolderDto,
      createdById: userId,
      tenantId,
      slug,
      path,
    });
    return folder;
  }

  async findFolderTreeByUuid(currentUser: CurrentUserDto, uuid: string) {
    const { tenantId } = currentUser;
    const folder = await this.folderRepository.findOneBy(
      {
        tenantId,
        uuid,
      },
      {
        include: [
          'id',
          'uuid',
          'name',
          'slug',
          'path',
          'parentId',
          ['name', 'label'],
          ['path', 'value'],
        ],
        relations: [
          {
            association: 'children',
            attributes: [
              'id',
              'uuid',
              'name',
              'slug',
              'path',
              'parentId',
              ['name', 'label'],
              ['path', 'value'],
            ],
          },
          {
            association: 'files',
            attributes: [
              'id',
              'uuid',
              'name',
              'folderId',
              'size',
              'mimeType',
              ['name', 'label'],
            ],
          },
        ],
      },
    );
    if (!folder) {
      throw new NotFoundException('Folder not found');
    }
    return folder;
  }

  private async getRootFolder(currentUser: CurrentUserDto) {
    const { tenantId } = currentUser;
    const slug = `root#${tenantId}`;
    const checkRoot = await this.folderRepository.findOneBy({
      tenantId,
      slug,
    });
    const rootFolder = join(this.rootUrl, slug);
    const checkIfExsist = await FileUtil.isExists(rootFolder);

    if (!checkIfExsist || !checkRoot) {
      if (!checkIfExsist) {
        await mkdir(rootFolder);
      }
      return await this.folderRepository.create({
        name: slug,
        slug,
        tenantId,
        path: `/${slug}`,
      });
    }

    return checkRoot;
  }
}
