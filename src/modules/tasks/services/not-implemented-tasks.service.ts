import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { Page } from '../../../common/pagination/page.js';
import type { TaskDto } from '../dto/task.dto.js';
import type { ITasksService } from '../interfaces/tasks-service.interface.js';

@Injectable()
export class NotImplementedTasksService implements ITasksService {
  listByProject(): Promise<Page<TaskDto>> {
    return notImplemented();
  }

  listAssignedToMe(): Promise<Page<TaskDto>> {
    return notImplemented();
  }

  create(): Promise<TaskDto> {
    return notImplemented();
  }

  get(): Promise<TaskDto> {
    return notImplemented();
  }

  update(): Promise<TaskDto> {
    return notImplemented();
  }

  delete(): Promise<void> {
    return notImplemented();
  }
}
