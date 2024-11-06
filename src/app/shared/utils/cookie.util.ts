import { CookieOptions } from 'express';

export const getCookieOptions = (): CookieOptions => {
  return {
    httpOnly: true,
    sameSite: 'strict',
    // secure: true,
    expires: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7),
  };
};
