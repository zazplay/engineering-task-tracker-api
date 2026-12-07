import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type { Comment } from '../entities/comment.entity.js';

export const COMMENTS_REPOSITORY = Symbol('COMMENTS_REPOSITORY');

export interface CreateCommentData {
  taskId: string;
  authorId: string;
  body: string;
}

export interface ICommentsRepository {
  findById(id: string): Promise<Comment | null>;
  /** Oldest first. */
  findByTask(taskId: string, page: PageRequest): Promise<Page<Comment>>;
  /** @throws NotFoundError TASK_NOT_FOUND | USER_NOT_FOUND */
  create(data: CreateCommentData): Promise<Comment>;
  update(id: string, body: string): Promise<Comment | null>;
  delete(id: string): Promise<boolean>;
}
