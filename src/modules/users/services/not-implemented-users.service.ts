import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { PageDto } from '../../../common/http/page.dto.js';
import type { UserDto, UserSummaryDto } from '../dto/user.dto.js';
import type { IUsersService } from '../interfaces/users-service.interface.js';

@Injectable()
export class NotImplementedUsersService implements IUsersService {
  search(): Promise<PageDto<UserSummaryDto>> {
    return notImplemented();
  }

  getById(): Promise<UserDto> {
    return notImplemented();
  }
}
