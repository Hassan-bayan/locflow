import { CreateLanguageDto } from './dto/create-language.dto';
import { LanguageRepository } from './language.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { BaseService } from 'src/app/shared/classes/base-service';

@Injectable()
export class LanguageService extends BaseService {
  constructor(private readonly languageRepository: LanguageRepository) {
    super(languageRepository);
  }

  async findByName(currentUser: CurrentUserDto, name: string) {
    const { tenantId } = currentUser;
    const data = await this.languageRepository.findOneBy({ name, tenantId });

    if (!data) {
      throw new NotFoundException('Language not found');
    }

    return data;
  }

  async findByListNames(currentUser: CurrentUserDto, names: Array<string>) {
    const { tenantId } = currentUser;
    const langs = await this.languageRepository.findByNameIn(tenantId, names);
    return langs;
  }

  async findByListIds(currentUser: CurrentUserDto, ids: Array<number>) {
    const { tenantId } = currentUser;
    const langs = await this.languageRepository.findByIdsIn(tenantId, ids);
    if (ids.length !== langs.length) {
      throw new NotFoundException('One or more langauge not found');
    }
    return langs;
  }

  async create(
    currentUser: CurrentUserDto,
    createLanguageDto: CreateLanguageDto,
  ) {
    const { tenantId } = currentUser;
    return await this.languageRepository.create({
      ...createLanguageDto,
      tenantId,
    });
  }

  async update(
    user: CurrentUserDto,
    id: string,
    createLanguageDto: CreateLanguageDto,
  ) {
    const { tenantId } = user;
    const lang = await this.languageRepository.findOneBy(
      { id },
      { tracking: true },
    );
    if (!lang || lang.tenantId !== tenantId) {
      throw new NotFoundException('Lookup not found');
    }
    Object.assign(lang, createLanguageDto);
    return await this.languageRepository.save(lang);
  }
}
