import type { UserDto } from '../dto/user.dto.js';

export const USERS_SERVICE = Symbol('USERS_SERVICE');

export interface IUsersService {
  getById(userId: string): Promise<UserDto>;
}
