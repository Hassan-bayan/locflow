import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'TenantIdAllowedForRoles', async: false })
export class TenantIdAllowedForRolesConstraint implements ValidatorConstraintInterface {
  validate(_: any, args: ValidationArguments) {
    const dto = args.object as any;
    const allowedRoles = [2, 3, 8, 9, 10];

    if (!dto.tenantId) return true;
    return allowedRoles.includes(dto.roleId);
  }

  defaultMessage(_: ValidationArguments) {
    return 'tenantId is only allowed when roleId is one of 2, 3, 8, 9, or 10';
  }
}
