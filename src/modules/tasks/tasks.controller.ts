import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUserId } from '../../common/auth/current-user.decorator.js';
import {
  ApiErrors,
  ApiPageResponse,
} from '../../common/http/api-responses.decorator.js';
import type { PageDto } from '../../common/http/page.dto.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import {
  CreateTaskDto,
  MyTasksQueryDto,
  TaskDto,
  TasksQueryDto,
  UpdateTaskDto,
} from './dto/task.dto.js';
import {
  TASKS_SERVICE,
  type ITasksService,
} from './interfaces/tasks-service.interface.js';

const PROJECT_NOT_FOUND = {
  404: 'Project not found or you are not a member (`PROJECT_NOT_FOUND`)',
};
const TASK_NOT_FOUND = {
  404: 'Task not found or not in your projects (`TASK_NOT_FOUND`)',
};
const ASSIGNEE = {
  422: 'The assignee is not a project member (`ASSIGNEE_NOT_MEMBER`) or is a viewer (`ASSIGNEE_IS_VIEWER`), or the project is archived (`PROJECT_ARCHIVED`)',
};

@ApiTags('Tasks')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller()
export class TasksController {
  constructor(@Inject(TASKS_SERVICE) private readonly tasks: ITasksService) {}

  @Get('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'List project tasks',
    description:
      'Filters combine with AND. Newest first unless `sortBy`/`sortOrder` say otherwise.',
  })
  @ApiPageResponse(TaskDto)
  @ApiErrors({ 400: 'Invalid query parameters', ...PROJECT_NOT_FOUND })
  listByProject(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Query() query: TasksQueryDto,
  ): Promise<PageDto<TaskDto>> {
    return this.tasks.listByProject(userId, projectId, query);
  }

  @Post('projects/:projectId/tasks')
  @ApiOperation({
    summary: 'Create a task',
    description: 'Managers and members. The current user becomes the reporter.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Viewers can’t create tasks (`FORBIDDEN`)',
    ...PROJECT_NOT_FOUND,
    ...ASSIGNEE,
  })
  create(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: CreateTaskDto,
  ): Promise<TaskDto> {
    return this.tasks.create(userId, projectId, dto);
  }

  @Get('tasks/assigned-to-me')
  @ApiOperation({
    summary: 'My tasks',
    description:
      'Tasks assigned to the current user in all their projects, nearest due date first.',
  })
  @ApiPageResponse(TaskDto)
  @ApiErrors({ 400: 'Invalid query parameters' })
  listAssignedToMe(
    @CurrentUserId() userId: string,
    @Query() query: MyTasksQueryDto,
  ): Promise<PageDto<TaskDto>> {
    return this.tasks.listAssignedToMe(userId, query);
  }

  @Get('tasks/:taskId')
  @ApiOperation({ summary: 'Get a task' })
  @ApiErrors({ 400: 'taskId is not a UUID', ...TASK_NOT_FOUND })
  get(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
  ): Promise<TaskDto> {
    return this.tasks.get(userId, taskId);
  }

  @Patch('tasks/:taskId')
  @ApiOperation({
    summary: 'Update a task',
    description:
      'Change status, assignee, deadline or details. Send only the fields to change. Any status can be set: there is no fixed workflow.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Viewers can’t edit tasks (`FORBIDDEN`)',
    ...TASK_NOT_FOUND,
    ...ASSIGNEE,
  })
  update(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() dto: UpdateTaskDto,
  ): Promise<TaskDto> {
    return this.tasks.update(userId, taskId, dto);
  }

  @Delete('tasks/:taskId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a task',
    description:
      'Managers or the reporter. Deletes its comments and attachments.',
  })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only managers or the reporter can delete the task (`FORBIDDEN`)',
    ...TASK_NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  delete(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
  ): Promise<void> {
    return this.tasks.delete(userId, taskId);
  }
}
