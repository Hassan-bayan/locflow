import { PartialType } from '@nestjs/swagger';
import { CreateNestedProjectDto } from './create-nested-project.dto ';

export class UpdateNestedProjectDto extends PartialType(CreateNestedProjectDto) {}
