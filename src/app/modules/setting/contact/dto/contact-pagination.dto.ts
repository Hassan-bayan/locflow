import { IsEnum, IsNotEmpty } from 'class-validator';
import { ContactTypeEnum } from '../enums/contact-type.enum';
import { PaginationDto } from 'src/app/shared/dtos/pagination.dto';

export class ContactPaginationDto extends PaginationDto {
  @IsNotEmpty()
  @IsEnum(ContactTypeEnum)
  readonly contactType: ContactTypeEnum;
}
