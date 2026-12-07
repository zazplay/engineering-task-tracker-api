import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { UserDto } from '../../users/dto/user.dto.js';
import type { LoginResponseDto } from '../dto/login.dto.js';
import type { IAuthService } from '../interfaces/auth-service.interface.js';

@Injectable()
export class NotImplementedAuthService implements IAuthService {
  login(): Promise<LoginResponseDto> {
    return notImplemented();
  }

  getCurrentUser(): Promise<UserDto> {
    return notImplemented();
  }
}
