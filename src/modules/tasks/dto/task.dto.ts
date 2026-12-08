import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsRFC3339,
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
  @ApiProperty({ enum: TaskStatus, enumName: 'TaskStatus' })
  status: TaskStatus;
  @ApiProperty({ enum: TaskPriority, enumName: 'TaskPriority' })
  priority: TaskPriority;
  reporter: UserSummaryDto;
  /** `null` while unassigned. */
  assignee: UserSummaryDto | null;
  /** Deadline; `null` when there is none. @example "2026-12-12T17:00:00.000Z" */
  dueDate: Date | null;
  /** Due date has passed and the task is neither `done` nor `cancelled`. */
  isOverdue: boolean;
  /** @example "2026-10-08T09:15:00.000Z" */
  createdAt: Date;
  /** @example "2026-12-01T14:42:00.000Z" */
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
  @ApiPropertyOptional({ enum: TaskStatus, enumName: 'TaskStatus' })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  /** Defaults to `medium`. */
  @ApiPropertyOptional({ enum: TaskPriority, enumName: 'TaskPriority' })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /**
   * A manager or member of the project (not a viewer).
   * @example "11111111-1111-4111-8111-000000000002"
   */
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  /** ISO 8601 date-time with a time zone; `null` for no deadline. @example "2026-12-20T17:00:00.000Z" */
  @IsOptional()
  @IsRFC3339({
    message: 'dueDate must be an ISO 8601 date-time, e.g. 2026-12-20T17:00:00Z',
  })
  dueDate?: string | null;
}

/**
 * Only the fields that are sent are changed. `null` clears `description`,
 * `assigneeId` and `dueDate`.
 */
export class UpdateTaskDto {
  /** @example "Calculate deck load (revised)" */
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(255)
  title?: string;

  /** @example "Include the updated crowd load." */
  @IsOptional()
  @IsString()
  @MaxLength(20000)
  description?: string | null;

  /** @example "in_review" */
  @ApiPropertyOptional({ enum: TaskStatus, enumName: 'TaskStatus' })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  /** @example "high" */
  @ApiPropertyOptional({ enum: TaskPriority, enumName: 'TaskPriority' })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  /**
   * A manager or member of the project (not a viewer); `null` unassigns.
   * @example "11111111-1111-4111-8111-000000000003"
   */
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  /** ISO 8601 date-time with a time zone; `null` removes the deadline. @example "2026-12-22T17:00:00.000Z" */
  @IsOptional()
  @IsRFC3339({
    message: 'dueDate must be an ISO 8601 date-time, e.g. 2026-12-20T17:00:00Z',
  })
  dueDate?: string | null;
}

export class TasksQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    isArray: true,
    description: 'Repeat or comma-separate: `status=todo&status=in_progress`.',
  })
  @IsOptional()
  @ToArray()
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus[];

  /** Only tasks of this assignee (user id). */
  @IsOptional()
  @IsUUID()
  assigneeId?: string;

  /** Only tasks without an assignee; takes precedence over `assigneeId`. */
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
  sortBy?: 'createdAt' | 'dueDate' | 'priority' = 'createdAt';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class MyTasksQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    enum: TaskStatus,
    enumName: 'TaskStatus',
    isArray: true,
  })
  @IsOptional()
  @ToArray()
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus[];

  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  overdue?: boolean;
}
