import { Includeable } from 'sequelize';

export class QueryOptionDto {
  readonly relations?: Includeable[];
  readonly tracking?: boolean;
  readonly include?: any[];
  readonly exclude?: any[];
  readonly softDelete?: boolean;
}
