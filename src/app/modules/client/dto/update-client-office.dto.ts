import { PartialType } from '@nestjs/swagger';
import { CreateClientOfficeDto } from './create-client-office.dto';

export class UpdateClientOfficeDto extends PartialType(CreateClientOfficeDto) {}
