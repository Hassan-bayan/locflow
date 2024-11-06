import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: any, context: ExecutionContext) => {
    const user = context.switchToHttp().getRequest().user;
    return data ? { [data]: user[data] } : user;
  },
);
