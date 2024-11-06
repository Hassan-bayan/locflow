import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'isEndDateAfterStartDate', async: false })
export class IsEndDateAfterStartDate implements ValidatorConstraintInterface {
  validate(endDate: Date, args: ValidationArguments) {
    const { startDate } = args.object as any;
    return endDate >= startDate;
  }

  defaultMessage(args: ValidationArguments) {
    return 'endDate must be after startDate';
  }
}
