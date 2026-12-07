import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { UserDto } from '../dto/user.dto.js';
import type { IUsersService } from '../interfaces/users-service.interface.js';

@Injectable()
export class NotImplementedUsersService implements IUsersService {
  getById(): Promise<UserDto> {
    return notImplemented();
  }
}
