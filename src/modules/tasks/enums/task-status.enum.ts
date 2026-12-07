export enum TaskStatus {
  Todo = 'todo',
  InProgress = 'in_progress',
  InReview = 'in_review',
  Done = 'done',
  Cancelled = 'cancelled',
}

// A task in one of these can't be overdue.
export const CLOSED_TASK_STATUSES = [TaskStatus.Done, TaskStatus.Cancelled];
