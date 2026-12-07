import { AuditableEntity } from '../../../common/entities/auditable.entity.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

export class Task extends AuditableEntity {
  projectId: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  reporterId: string;
  assigneeId: string | null;
  dueDate: Date | null;
}
