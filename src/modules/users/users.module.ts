import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { USERS_REPOSITORY } from './interfaces/users-repository.interface.js';
import { TypeOrmUsersRepository } from './repositories/typeorm-users.repository.js';
import { UserSchema } from './repositories/user.schema.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserSchema])],
  providers: [{ provide: USERS_REPOSITORY, useClass: TypeOrmUsersRepository }],
  exports: [USERS_REPOSITORY],
})
export class UsersModule {}
