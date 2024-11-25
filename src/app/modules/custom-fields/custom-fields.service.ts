import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateCustomFieldDto } from './dto/create-custom-field.dto';
import { UpdateCustomFieldDto } from './dto/update-custom-field.dto';
import { BaseService } from '../../../app/shared/classes/base-service';
import { CustomFieldsRepository } from './repositories/custom-fields.repository';
import { CustomFieldEntity } from '../../../app/shared/entities/customFields.entity';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

@Injectable()
export class CustomFieldsService extends BaseService{
  
  constructor(private readonly customFieldsRepository: CustomFieldsRepository) {
    super(customFieldsRepository);
  }
  async create( createCustomFieldDto: CreateCustomFieldDto) {

    const checkIfExsists = await this.customFieldsRepository.findOneBy({
      name: createCustomFieldDto.name,
      modelName: createCustomFieldDto.modelName
    });

    if (checkIfExsists) {
      throw new BadRequestException('Field already exsist for this entity');
    }

    return await this.customFieldsRepository.create(createCustomFieldDto)

  };

  async findAllCustomField(paginationDto: PaginationDto) {
    return await this.customFieldsRepository.findAllBy(paginationDto)
  }

  async createCustomField({
    customFieldValues,
    entityId,
    model,
  }: {
    customFieldValues: { attrValue: string; customFieldId: number }[];
    entityId: number;
    model: any;
  }): Promise<void> {
    if (customFieldValues?.length) {
      await Promise.all(
        customFieldValues.map(field =>
          model.create({
            attrValue: field.attrValue,
            entityId: entityId,
            customFieldId: field.customFieldId,
          })
        )
      );
    }
  }

  async findCustomFieldsForModel(modelName?: string): Promise<CustomFieldEntity[]> {
    return CustomFieldEntity.findAll({
      where: modelName ? { modelName } : undefined,
    });
  }
  

  findOne(id: number) {
    return `This action returns a #${id} customField`;
  }

  update(id: number, updateCustomFieldDto: UpdateCustomFieldDto) {
    return `This action updates a #${id} customField`;
  }

  remove(id: number) {
    return `This action removes a #${id} customField`;
  }
}
