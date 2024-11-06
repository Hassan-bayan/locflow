import { hash, genSalt } from 'bcrypt';

export const hashPasswordUtil = async (password: string): Promise<string> => {
  const salt = await genSalt(10);
  const hashedPass = await hash(password, salt);
  return hashedPass;
};
