import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TASKS_REPOSITORY } from './interfaces/tasks-repository.interface.js';
import { TaskSchema } from './repositories/task.schema.js';
import { TypeOrmTasksRepository } from './repositories/typeorm-tasks.repository.js';
import { TASKS_SERVICE } from './interfaces/tasks-service.interface.js';
import { NotImplementedTasksService } from './services/not-implemented-tasks.service.js';
import { TasksController } from './tasks.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([TaskSchema])],
  controllers: [TasksController],
  providers: [
    { provide: TASKS_SERVICE, useClass: NotImplementedTasksService },
    { provide: TASKS_REPOSITORY, useClass: TypeOrmTasksRepository },
  ],
  exports: [TASKS_REPOSITORY],
})
export class TasksModule {}
