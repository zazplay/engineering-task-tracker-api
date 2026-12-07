import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { LOGIN_THROTTLE } from '../../common/auth/login-throttler.guard.js';
import { PASSWORD_HASHER } from '../../common/security/password-hasher.js';
import { ScryptPasswordHasher } from '../../common/security/scrypt-password-hasher.js';
import { AuthController } from './auth.controller.js';
import { AUTH_SERVICE } from './interfaces/auth-service.interface.js';
import { NotImplementedAuthService } from './services/not-implemented-auth.service.js';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [LOGIN_THROTTLE],
      errorMessage: 'Too many sign-in attempts, try again later',
    }),
  ],
  controllers: [AuthController],
  providers: [
    { provide: AUTH_SERVICE, useClass: NotImplementedAuthService },
    { provide: PASSWORD_HASHER, useClass: ScryptPasswordHasher },
  ],
})
export class AuthModule {}
