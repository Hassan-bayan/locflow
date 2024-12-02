import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CustomFieldsService } from './custom-fields.service';
import { CreateCustomFieldDto } from './dto/create-custom-field.dto';
import { UpdateCustomFieldDto } from './dto/update-custom-field.dto';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUserDto } from 'src/app/shared/dtos/current-user.dto';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';
import { GetUser } from 'src/app/shared/decorators/user.decorator';

@ApiTags('custom-fields')
@Controller('custom-fields')
export class CustomFieldsController {
  constructor(private readonly customFieldsService: CustomFieldsService) { }

  @Post()
  create(
    @Body() createCustomFieldDto: CreateCustomFieldDto,
  ) {
    return this.customFieldsService.create( createCustomFieldDto);
  }

  @Get()
  async findAll(
    @Query() paginationDto: PaginationDto,
  ) {
    return await this.customFieldsService.findAllCustomField(paginationDto);
  }

  @Get('forModel')
  @ApiQuery({
    name: 'modelName',
    required: false,
    description: 'Filter custom fields by model name (e.g., Project, Client, ClientOffice , Vendor)',
    enum: ['Project', 'Client', 'ClientOffice', 'Vendor'],
  })
  async findCustomFieldsForModel(@Query('modelName') modelName?: string) {
    if (modelName && !['Project', 'Client', 'ClientOffice', 'Vendor'].includes(modelName)) {
      throw new Error('modelName must be one of the following: Project, Client, ClientOffice, or Vendor');
    }
    return await this.customFieldsService.findCustomFieldsForModel(modelName);
  }
  


  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customFieldsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCustomFieldDto: UpdateCustomFieldDto) {
    return this.customFieldsService.update(+id, updateCustomFieldDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.customFieldsService.remove(+id);
  }
}
