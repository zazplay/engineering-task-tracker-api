import { EntitySchema } from 'typeorm';
import {
  auditableColumns,
  notBlank,
} from '../../../common/database/schema/columns.js';
import { Task } from '../entities/task.entity.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

export const TaskSchema = new EntitySchema<Task>({
  name: 'Task',
  target: Task,
  tableName: 'tasks',
  columns: {
    ...auditableColumns('tasks'),
    projectId: { name: 'project_id', type: 'uuid' },
    title: { type: 'varchar', length: 255 },
    description: { type: 'text', nullable: true },
    status: {
      type: 'enum',
      enum: TaskStatus,
      enumName: 'task_status',
      default: TaskStatus.Todo,
    },
    // Declared low..critical, so ORDER BY priority sorts by importance.
    priority: {
      type: 'enum',
      enum: TaskPriority,
      enumName: 'task_priority',
      default: TaskPriority.Medium,
    },
    reporterId: { name: 'reporter_id', type: 'uuid' },
    assigneeId: { name: 'assignee_id', type: 'uuid', nullable: true },
    dueDate: { name: 'due_date', type: 'timestamptz', nullable: true },
  },
  foreignKeys: [
    {
      name: 'fk_tasks_project_id',
      target: 'Project',
      columnNames: ['project_id'],
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    },
    {
      name: 'fk_tasks_reporter_id',
      target: 'User',
      columnNames: ['reporter_id'],
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    },
    {
      // The assignee must be a project member. The migration uses
      // `ON DELETE SET NULL ("assignee_id")` (PG 15+), which TypeORM can't
      // express: a plain SET NULL would also null project_id.
      name: 'fk_tasks_assignee_membership',
      target: 'ProjectMember',
      columnNames: ['project_id', 'assignee_id'],
      referencedColumnNames: ['projectId', 'userId'],
      onDelete: 'SET NULL',
    },
  ],
  indices: [
    { name: 'ix_tasks_project_id_status', columns: ['projectId', 'status'] },
    {
      name: 'ix_tasks_project_id_assignee_id',
      columns: ['projectId', 'assigneeId'],
      where: `"assignee_id" IS NOT NULL`,
    },
    {
      name: 'ix_tasks_assignee_id_status',
      columns: ['assigneeId', 'status'],
      where: `"assignee_id" IS NOT NULL`,
    },
    { name: 'ix_tasks_reporter_id', columns: ['reporterId'] },
    {
      name: 'ix_tasks_project_id_due_date_open',
      columns: ['projectId', 'dueDate'],
      where: `"due_date" IS NOT NULL AND "status" NOT IN ('done', 'cancelled')`,
    },
  ],
  checks: [{ name: 'ck_tasks_title_not_blank', expression: notBlank('title') }],
});
