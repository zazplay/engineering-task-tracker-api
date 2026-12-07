import type { PageDto } from '../../../common/http/page.dto.js';
import type {
  CreateTaskDto,
  MyTasksQueryDto,
  TaskDto,
  TasksQueryDto,
  UpdateTaskDto,
} from '../dto/task.dto.js';

export const TASKS_SERVICE = Symbol('TASKS_SERVICE');

export interface ITasksService {
  listByProject(
    userId: string,
    projectId: string,
    query: TasksQueryDto,
  ): Promise<PageDto<TaskDto>>;
  /** Tasks assigned to the user across all projects. */
  listAssignedToMe(
    userId: string,
    query: MyTasksQueryDto,
  ): Promise<PageDto<TaskDto>>;
  /**
   * Members and managers; the user becomes the reporter. The assignee must
   * be a manager or member (ASSIGNEE_IS_VIEWER otherwise).
   */
  create(
    userId: string,
    projectId: string,
    dto: CreateTaskDto,
  ): Promise<TaskDto>;
  get(userId: string, taskId: string): Promise<TaskDto>;
  update(userId: string, taskId: string, dto: UpdateTaskDto): Promise<TaskDto>;
  /** Managers or the reporter. */
  delete(userId: string, taskId: string): Promise<void>;
}
