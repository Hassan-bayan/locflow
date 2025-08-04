export class PayloadDto {
  readonly userId: number;
  readonly uuid: string;
  readonly tenantId?: number;
  readonly email?: string;
  readonly roleId: number;
}
