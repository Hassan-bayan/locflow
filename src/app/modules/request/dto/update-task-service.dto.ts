import { PartialType } from '@nestjs/swagger';
import { AddTaskServiceDto } from './add-task-service.dto';

export class UpdateTaskServiceDto extends PartialType(AddTaskServiceDto) {}
