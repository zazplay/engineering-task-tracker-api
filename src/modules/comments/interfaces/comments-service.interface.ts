import type {
  PageDto,
  PaginationQueryDto,
} from '../../../common/http/page.dto.js';
import type {
  CommentDto,
  CreateCommentDto,
  UpdateCommentDto,
} from '../dto/comment.dto.js';

export const COMMENTS_SERVICE = Symbol('COMMENTS_SERVICE');

export interface ICommentsService {
  /** Oldest first. */
  list(
    userId: string,
    taskId: string,
    query: PaginationQueryDto,
  ): Promise<PageDto<CommentDto>>;
  /** Any project member except viewers. */
  create(
    userId: string,
    taskId: string,
    dto: CreateCommentDto,
  ): Promise<CommentDto>;
  /** Author only. */
  update(
    userId: string,
    commentId: string,
    dto: UpdateCommentDto,
  ): Promise<CommentDto>;
  /** Author or a project manager. */
  delete(userId: string, commentId: string): Promise<void>;
}
