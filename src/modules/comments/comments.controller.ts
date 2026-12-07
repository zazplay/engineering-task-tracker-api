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
  CommentDto,
  CreateCommentDto,
  UpdateCommentDto,
} from './dto/comment.dto.js';
import {
  COMMENTS_SERVICE,
  type ICommentsService,
} from './interfaces/comments-service.interface.js';

const TASK_NOT_FOUND = {
  404: 'Task not found or not in your projects (`TASK_NOT_FOUND`)',
};
const COMMENT_NOT_FOUND = { 404: 'Comment not found (`COMMENT_NOT_FOUND`)' };

@ApiTags('Comments')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller()
export class CommentsController {
  constructor(
    @Inject(COMMENTS_SERVICE) private readonly comments: ICommentsService,
  ) {}

  @Get('tasks/:taskId/comments')
  @ApiOperation({ summary: 'List task comments', description: 'Oldest first.' })
  @ApiPageResponse(CommentDto)
  @ApiErrors({ 400: 'Invalid parameters', ...TASK_NOT_FOUND })
  list(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PageDto<CommentDto>> {
    return this.comments.list(userId, taskId, query);
  }

  @Post('tasks/:taskId/comments')
  @ApiOperation({
    summary: 'Add a comment',
    description: 'Managers and members.',
  })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Viewers can’t comment (`FORBIDDEN`)',
    ...TASK_NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  create(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentDto> {
    return this.comments.create(userId, taskId, dto);
  }

  @Patch('comments/:commentId')
  @ApiOperation({ summary: 'Edit a comment', description: 'Author only.' })
  @ApiErrors({
    400: 'Invalid body',
    403: 'Only the author can edit the comment (`FORBIDDEN`)',
    ...COMMENT_NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  update(
    @CurrentUserId() userId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentDto> {
    return this.comments.update(userId, commentId, dto);
  }

  @Delete('comments/:commentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a comment',
    description: 'Author or a project manager.',
  })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only the author or a manager can delete the comment (`FORBIDDEN`)',
    ...COMMENT_NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  delete(
    @CurrentUserId() userId: string,
    @Param('commentId', ParseUUIDPipe) commentId: string,
  ): Promise<void> {
    return this.comments.delete(userId, commentId);
  }
}
