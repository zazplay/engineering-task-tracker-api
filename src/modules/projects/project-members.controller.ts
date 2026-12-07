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
import {
  PaginationQueryDto,
  type PageDto,
} from '../../common/http/page.dto.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import {
  AddProjectMemberDto,
  ProjectMemberDto,
  UpdateProjectMemberDto,
} from './dto/project-member.dto.js';
import {
  PROJECT_MEMBERS_SERVICE,
  type IProjectMembersService,
} from './interfaces/project-members-service.interface.js';

const NOT_FOUND = {
  404: 'Project not found or you are not a member (`PROJECT_NOT_FOUND`)',
};
const MEMBER_NOT_FOUND = {
  404: 'Project or member not found (`MEMBER_NOT_FOUND`)',
};

@ApiTags('Project members')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller('projects/:projectId/members')
export class ProjectMembersController {
  constructor(
    @Inject(PROJECT_MEMBERS_SERVICE)
    private readonly members: IProjectMembersService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List project members',
    description: 'In order of joining.',
  })
  @ApiPageResponse(ProjectMemberDto)
  @ApiErrors({ 400: 'Invalid parameters', ...NOT_FOUND })
  list(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PageDto<ProjectMemberDto>> {
    return this.members.list(userId, projectId, query);
  }

  @Post()
  @ApiOperation({
    summary: 'Add a member',
    description: 'Managers only. The user is found by email.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Only managers can add members (`FORBIDDEN`)',
    404: 'No registered user with this email (`USER_NOT_FOUND`)',
    409: 'The user is already a member (`ALREADY_MEMBER`)',
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  add(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() dto: AddProjectMemberDto,
  ): Promise<ProjectMemberDto> {
    return this.members.add(userId, projectId, dto);
  }

  @Patch(':memberId')
  @ApiOperation({
    summary: 'Change a member’s role',
    description: 'Managers only. `memberId` is the member’s user id.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Only managers can change roles (`FORBIDDEN`)',
    ...MEMBER_NOT_FOUND,
    422: 'The owner must stay a manager (`OWNER_ROLE_FIXED`) or the project is archived (`PROJECT_ARCHIVED`)',
  })
  updateRole(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Body() dto: UpdateProjectMemberDto,
  ): Promise<ProjectMemberDto> {
    return this.members.updateRole(userId, projectId, memberId, dto);
  }

  @Delete(':memberId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Remove a member',
    description:
      'Managers, or a member leaving the project. Their tasks in this project become unassigned.',
  })
  @ApiNoContentResponse({ description: 'Removed' })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only managers can remove other members (`FORBIDDEN`)',
    ...MEMBER_NOT_FOUND,
    422: 'Transfer ownership before removing the owner (`OWNER_CANNOT_LEAVE`) or the project is archived (`PROJECT_ARCHIVED`)',
  })
  remove(
    @CurrentUserId() userId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ): Promise<void> {
    return this.members.remove(userId, projectId, memberId);
  }
}
