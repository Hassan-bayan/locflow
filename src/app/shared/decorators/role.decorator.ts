import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';
export const Permissions = (permissions: string[], roles?: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
