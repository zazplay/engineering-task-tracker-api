import {
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  ApiErrors,
  ApiPageResponse,
} from '../../common/http/api-responses.decorator.js';
import type { PageDto } from '../../common/http/page.dto.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import { UserDto, UserSummaryDto } from './dto/user.dto.js';
import { UsersQueryDto } from './dto/users-query.dto.js';
import {
  USERS_SERVICE,
  type IUsersService,
} from './interfaces/users-service.interface.js';

@ApiTags('Users')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller('users')
export class UsersController {
  constructor(@Inject(USERS_SERVICE) private readonly users: IUsersService) {}

  @Get()
  @ApiOperation({
    summary: 'Search users',
    description: 'Active users by name or email, e.g. to add a project member.',
  })
  @ApiPageResponse(UserSummaryDto)
  @ApiErrors({ 400: 'Invalid query parameters' })
  search(@Query() query: UsersQueryDto): Promise<PageDto<UserSummaryDto>> {
    return this.users.search(query);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get a user' })
  @ApiErrors({
    400: 'userId is not a UUID',
    404: 'User not found (`USER_NOT_FOUND`)',
  })
  getById(@Param('userId', ParseUUIDPipe) userId: string): Promise<UserDto> {
    return this.users.getById(userId);
  }
}
