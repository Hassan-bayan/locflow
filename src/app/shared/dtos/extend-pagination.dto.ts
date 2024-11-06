import { Includeable } from 'sequelize';

export class ExtendPaginationDto {
  readonly select?: string[];
  readonly exclude?: string[];
  readonly relations?: Includeable[];
  readonly groupBy?: string[];
  readonly softDelete?: boolean = false;
}
