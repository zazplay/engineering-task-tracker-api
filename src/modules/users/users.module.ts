import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { USERS_REPOSITORY } from './interfaces/users-repository.interface.js';
import { USERS_SERVICE } from './interfaces/users-service.interface.js';
import { TypeOrmUsersRepository } from './repositories/typeorm-users.repository.js';
import { UserSchema } from './repositories/user.schema.js';
import { NotImplementedUsersService } from './services/not-implemented-users.service.js';
import { UsersController } from './users.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserSchema])],
  controllers: [UsersController],
  providers: [
    { provide: USERS_REPOSITORY, useClass: TypeOrmUsersRepository },
    { provide: USERS_SERVICE, useClass: NotImplementedUsersService },
  ],
  exports: [USERS_REPOSITORY],
})
export class UsersModule {}
