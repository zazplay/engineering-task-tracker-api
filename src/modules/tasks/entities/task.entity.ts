import { BaseEntity } from '../../../common/entities/base.entity.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

export class Task extends BaseEntity {
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  /** User who created the task. */
  reporterId: string;
  /** Assigned project member; `null` while unassigned. */
  assigneeId: string | null;
  /** Deadline; `null` when the task has none. */
  dueDate: Date | null;
}
