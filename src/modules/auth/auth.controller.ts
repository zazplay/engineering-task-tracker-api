import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUserId } from '../../common/auth/current-user.decorator.js';
import { LoginThrottlerGuard } from '../../common/auth/login-throttler.guard.js';
import { Public } from '../../common/auth/public.decorator.js';
import { ApiErrors } from '../../common/http/api-responses.decorator.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import { UserDto } from '../users/dto/user.dto.js';
import { LoginDto, LoginResponseDto } from './dto/login.dto.js';
import {
  AUTH_SERVICE,
  type IAuthService,
} from './interfaces/auth-service.interface.js';

@ApiTags('Auth')
@ApiErrors({ 501: 'Not implemented yet' })
@Controller('auth')
export class AuthController {
  constructor(@Inject(AUTH_SERVICE) private readonly auth: IAuthService) {}

  @Public()
  @UseGuards(LoginThrottlerGuard)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Sign in',
    description:
      'Exchanges email and password for a JWT access token. Public. Seeded users share the password `Password123!`.',
  })
  @ApiErrors({
    400: 'Invalid body',
    401: 'Wrong email or password, or the user is deactivated (`INVALID_CREDENTIALS`)',
    429: 'More than 5 attempts per minute for this email (`TOO_MANY_REQUESTS`); see `Retry-After`',
  })
  login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    return this.auth.login(dto);
  }

  @Get('me')
  @ApiBearerAuth(BEARER_AUTH)
  @ApiOperation({ summary: 'Current user' })
  @ApiErrors({ 401: 'Missing or invalid access token' })
  me(@CurrentUserId() userId: string): Promise<UserDto> {
    return this.auth.getCurrentUser(userId);
  }
}
