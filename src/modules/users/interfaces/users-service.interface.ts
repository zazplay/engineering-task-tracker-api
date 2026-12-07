import type { PageDto } from '../../../common/http/page.dto.js';
import type { UserDto, UserSummaryDto } from '../dto/user.dto.js';
import type { UsersQueryDto } from '../dto/users-query.dto.js';

export const USERS_SERVICE = Symbol('USERS_SERVICE');

export interface IUsersService {
  /** Active users, e.g. to pick a new project member. */
  search(query: UsersQueryDto): Promise<PageDto<UserSummaryDto>>;
  getById(userId: string): Promise<UserDto>;
}
