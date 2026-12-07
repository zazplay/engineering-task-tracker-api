import {
  Controller,
  Get,
  Inject,
  Param,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../../common/http/api-responses.decorator.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import { UserDto } from './dto/user.dto.js';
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
