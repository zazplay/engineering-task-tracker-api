import { AuditableEntity } from '../../../common/entities/auditable.entity.js';

export class Comment extends AuditableEntity {
  taskId: string;
  authorId: string;
  body: string;
}
