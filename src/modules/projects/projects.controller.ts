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
  CreateProjectDto,
  ProjectDto,
  ProjectsQueryDto,
  TransferOwnershipDto,
  UpdateProjectDto,
} from './dto/project.dto.js';
import {
  PROJECTS_SERVICE,
  type IProjectsService,
} from './interfaces/projects-service.interface.js';

const NOT_FOUND = {
  404: 'Project not found or you are not a member (`PROJECT_NOT_FOUND`)',
};

@ApiTags('Projects')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller('projects')
export class ProjectsController {
  constructor(
    @Inject(PROJECTS_SERVICE) private readonly projects: IProjectsService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List my projects',
    description: 'Projects the current user is a member of, newest first.',
  })
  @ApiPageResponse(ProjectDto)
  @ApiErrors({ 400: 'Invalid query parameters' })
  list(
    @CurrentUserId() userId: string,
    @Query() query: ProjectsQueryDto,
  ): Promise<PageDto<ProjectDto>> {
    return this.projects.list(userId, query);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a project',
    description: 'The current user becomes the owner and a manager.',
  })
  @ApiErrors({ 400: 'Invalid body' })
  create(
    @CurrentUserId() userId: string,
    @Body() dto: CreateProjectDto,
  ): Promise<ProjectDto> {
    return this.projects.create(userId, dto);
  }

  @Get(':projectId')
  @ApiOperation({ summary: 'Get a project' })
  @ApiErrors({ 400: 'projectId is not a UUID', ...NOT_FOUND })
  get(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ): Promise<ProjectDto> {
    return this.projects.get(userId, projectId);
  }

  @Patch(':projectId')
  @ApiOperation({
    summary: 'Update a project',
    description: 'Managers only. Send only the fields to change.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Only managers can edit the project (`FORBIDDEN`)',
    ...NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  update(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<ProjectDto> {
    return this.projects.update(userId, projectId, dto);
  }

  @Post(':projectId/archive')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Archive a project',
    description: 'Managers only. An archived project becomes read-only.',
  })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only managers can archive the project (`FORBIDDEN`)',
    ...NOT_FOUND,
    409: 'The project is already archived (`PROJECT_ALREADY_ARCHIVED`)',
  })
  archive(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ): Promise<ProjectDto> {
    return this.projects.archive(userId, projectId);
  }

  @Post(':projectId/transfer-ownership')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Transfer ownership',
    description:
      'Owner only. The new owner must already be a member and becomes a manager. Also allowed for archived projects, which still need an owner.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Only the owner can transfer ownership (`FORBIDDEN`)',
    ...NOT_FOUND,
    422: 'The new owner is not a member (`NEW_OWNER_NOT_MEMBER`)',
  })
  transferOwnership(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: TransferOwnershipDto,
  ): Promise<ProjectDto> {
    return this.projects.transferOwnership(userId, projectId, dto);
  }

  @Delete(':projectId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a project',
    description:
      'Owner only. Deletes its members, tasks, comments and attachments.',
  })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only the owner can delete the project (`FORBIDDEN`)',
    ...NOT_FOUND,
  })
  delete(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ): Promise<void> {
    return this.projects.delete(userId, projectId);
  }
}
