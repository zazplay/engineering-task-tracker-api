import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/page.dto.js';
import { ToArray, ToBoolean } from '../../../common/http/query-transforms.js';
import { UserSummaryDto } from '../../users/dto/user.dto.js';
import { TaskPriority } from '../enums/task-priority.enum.js';
import { TaskStatus } from '../enums/task-status.enum.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class TaskDto {
  /** @example "33333333-3333-4333-8333-000000000001" */
  id: string;
  /** @example "22222222-2222-4222-8222-000000000001" */
  projectId: string;
  /** @example "Calculate deck load" */
  title: string;
  /** @example "Live and wind loads for the main span." */
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  reporter: UserSummaryDto;
  /** `null` while unassigned. */
  assignee: UserSummaryDto | null;
  /** Deadline; `null` when there is none. */
  dueDate: Date | null;
  /** Due date has passed and the task is neither `done` nor `cancelled`. */
  isOverdue: boolean;
  /** @example 2 */
  commentsCount: number;
  /** @example 1 */
  attachmentsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export class CreateTaskDto {
  /** @example "Calculate deck load" */
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title: string;

  /** @example "Live and wind loads for the main span." */
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  description?: string | null;

  /** Defaults to `todo`. */
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  /** Defaults to `medium`. */
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /**
   * Must be a member of the project.
   * @example "11111111-1111-4111-8111-000000000002"
   */
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  /** ISO 8601 date-time. @example "2026-12-20T17:00:00.000Z" */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date | null;
}

/**
 * Only the fields that are sent are changed. `null` clears `description`,
 * `assigneeId` and `dueDate`.
 */
export class UpdateTaskDto {
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20000)
  description?: string | null;

  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /** Must be a member of the project; `null` unassigns. */
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date | null;
}

export class TasksQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: TaskStatus,
    isArray: true,
    description: 'Repeat or comma-separate: `status=todo&status=in_progress`.',
  })
  @IsOptional()
  @ToArray()
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus[];

  /** @example "11111111-1111-4111-8111-000000000002" */
  @IsOptional()
  @IsUUID()
  assigneeId?: string;

  /** Only tasks without an assignee. */
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  unassigned?: boolean;

  /** Only overdue tasks (see `TaskDto.isOverdue`). */
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  overdue?: boolean;

  /** Tasks without a due date come last when sorting by `dueDate`. */
  @IsOptional()
  @IsIn(['createdAt', 'dueDate', 'priority'])
  sortBy: 'createdAt' | 'dueDate' | 'priority' = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'desc';
}

export class MyTasksQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: TaskStatus, isArray: true })
  @IsOptional()
  @ToArray()
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus[];

  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  overdue?: boolean;
}
