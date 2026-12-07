import type { UserDto } from '../../users/dto/user.dto.js';
import type { LoginDto, LoginResponseDto } from '../dto/login.dto.js';

export const AUTH_SERVICE = Symbol('AUTH_SERVICE');

export interface IAuthService {
  /** @throws 401 INVALID_CREDENTIALS, also for deactivated users */
  login(dto: LoginDto): Promise<LoginResponseDto>;
  getCurrentUser(userId: string): Promise<UserDto>;
}
