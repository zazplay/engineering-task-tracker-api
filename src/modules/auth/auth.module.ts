import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AUTH_SERVICE } from './interfaces/auth-service.interface.js';
import { NotImplementedAuthService } from './services/not-implemented-auth.service.js';

@Module({
  controllers: [AuthController],
  providers: [{ provide: AUTH_SERVICE, useClass: NotImplementedAuthService }],
})
export class AuthModule {}
