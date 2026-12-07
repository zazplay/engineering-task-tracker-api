import { AuditableEntity } from '../../../common/entities/auditable.entity.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

export class Task extends AuditableEntity {
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  /** User who created the task. */
  reporterId: string;
  /** Assigned project member; `null` while unassigned. */
  assigneeId: string | null;
  /** Deadline as an instant (`timestamptz`, UTC); `null` when the task has none. */
  dueDate: Date | null;
}
