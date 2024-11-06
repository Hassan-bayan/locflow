import { IsNumber, IsOptional } from 'class-validator';

export class UpdateProjectPeopleDto {
  @IsOptional()
  @IsNumber()
  readonly salesPersonId?: number;

  @IsOptional()
  @IsNumber()
  readonly accountManagerId?: number;
}
