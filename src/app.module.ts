import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { BearerTokenGuard } from './common/auth/bearer-token.guard.js';
import { HealthModule } from './common/health/health.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { AttachmentsModule } from './modules/attachments/attachments.module.js';
import { CommentsModule } from './modules/comments/comments.module.js';
import { ProjectsModule } from './modules/projects/projects.module.js';
import { TasksModule } from './modules/tasks/tasks.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { validateEnv } from './common/config/env.schema.js';
import { DatabaseModule } from './common/database/database.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    DatabaseModule,
    HealthModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    TasksModule,
    CommentsModule,
    AttachmentsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: BearerTokenGuard }],
})
export class AppModule {}
