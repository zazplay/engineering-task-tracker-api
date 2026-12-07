import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type { Task } from '../entities/task.entity.js';
import type { TaskPriority } from '../enums/task-priority.enum.js';
import type { TaskStatus } from '../enums/task-status.enum.js';

export const TASKS_REPOSITORY = Symbol('TASKS_REPOSITORY');

export interface CreateTaskData {
  projectId: string;
  title: string;
  description: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  reporterId: string;
  assigneeId: string | null;
  dueDate: Date | null;
}

export type UpdateTaskData = Partial<
  Pick<
    Task,
    'title' | 'description' | 'status' | 'priority' | 'assigneeId' | 'dueDate'
  >
>;

export interface TaskFilter {
  projectId?: string;
  /** `null` selects unassigned tasks. */
  assigneeId?: string | null;
  statuses?: TaskStatus[];
  /** Open tasks whose due date has passed. */
  overdue?: boolean;
}

export interface TaskSort {
  field: 'createdAt' | 'dueDate' | 'priority';
  direction: 'asc' | 'desc';
}

export interface ITasksRepository {
  findById(id: string): Promise<Task | null>;
  find(
    filter: TaskFilter,
    page: PageRequest,
    sort?: TaskSort,
  ): Promise<Page<Task>>;
  /**
   * @throws NotFoundError PROJECT_NOT_FOUND | USER_NOT_FOUND
   * @throws BusinessRuleError ASSIGNEE_NOT_MEMBER
   */
  create(data: CreateTaskData): Promise<Task>;
  /** @throws BusinessRuleError ASSIGNEE_NOT_MEMBER */
  update(id: string, data: UpdateTaskData): Promise<Task | null>;
  /** Deletes the task with its comments and attachments. */
  delete(id: string): Promise<boolean>;
}
