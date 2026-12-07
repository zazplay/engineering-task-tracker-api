import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { paginate } from '../../../common/database/paginate.js';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import { NotFoundError } from '../../../common/errors/domain-errors.js';
import type { Page, PageRequest } from '../../../common/pagination/page.js';
import { Comment } from '../entities/comment.entity.js';
import type {
  CreateCommentData,
  ICommentsRepository,
} from '../interfaces/comments-repository.interface.js';
import { CommentSchema } from './comment.schema.js';

@Injectable()
export class TypeOrmCommentsRepository implements ICommentsRepository {
  constructor(
    @InjectRepository(CommentSchema)
    private readonly comments: Repository<Comment>,
  ) {}

  findById(id: string): Promise<Comment | null> {
    return this.comments.findOneBy({ id });
  }

  findByTask(taskId: string, page: PageRequest): Promise<Page<Comment>> {
    const query = this.comments
      .createQueryBuilder('comment')
      .where('comment.taskId = :taskId', { taskId })
      .orderBy('comment.createdAt', 'ASC')
      .addOrderBy('comment.id', 'ASC');
    return paginate(query, page);
  }

  async create(data: CreateCommentData): Promise<Comment> {
    try {
      return await this.comments.save(this.comments.create(data));
    } catch (error) {
      rethrowConstraintError(error, {
        fk_comments_task_id: () =>
          new NotFoundError('TASK_NOT_FOUND', 'Task not found'),
        fk_comments_author_id: () =>
          new NotFoundError('USER_NOT_FOUND', 'Author not found'),
      });
    }
  }

  async update(id: string, body: string): Promise<Comment | null> {
    const result = await this.comments.update({ id }, { body });
    return result.affected ? this.findById(id) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.comments.delete({ id });
    return Boolean(result.affected);
  }
}
