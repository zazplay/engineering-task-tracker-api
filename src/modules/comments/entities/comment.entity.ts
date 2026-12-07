import { BaseEntity } from '../../../common/entities/base.entity.js';

export class Comment extends BaseEntity {
  taskId: string;
  authorId: string;
  body: string;
}
