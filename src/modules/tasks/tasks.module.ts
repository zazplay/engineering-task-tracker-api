import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TASKS_REPOSITORY } from './interfaces/tasks-repository.interface.js';
import { TaskSchema } from './repositories/task.schema.js';
import { TypeOrmTasksRepository } from './repositories/typeorm-tasks.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([TaskSchema])],
  providers: [{ provide: TASKS_REPOSITORY, useClass: TypeOrmTasksRepository }],
  exports: [TASKS_REPOSITORY],
})
export class TasksModule {}
