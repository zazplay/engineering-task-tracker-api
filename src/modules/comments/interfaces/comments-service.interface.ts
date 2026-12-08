import type { Page, PageRequest } from '../../../common/pagination/page.js';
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
    query: PageRequest,
  ): Promise<Page<CommentDto>>;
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
