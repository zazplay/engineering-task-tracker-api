import { EntitySchema } from 'typeorm';
import {
  auditableColumns,
  notBlank,
} from '../../../common/database/schema/columns.js';
import { Comment } from '../entities/comment.entity.js';

export const CommentSchema = new EntitySchema<Comment>({
  name: 'Comment',
  target: Comment,
  tableName: 'comments',
  columns: {
    ...auditableColumns('comments'),
    taskId: { name: 'task_id', type: 'uuid' },
    authorId: { name: 'author_id', type: 'uuid' },
    body: { type: 'text' },
  },
  foreignKeys: [
    {
      name: 'fk_comments_task_id',
      target: 'Task',
      columnNames: ['task_id'],
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    },
    {
      name: 'fk_comments_author_id',
      target: 'User',
      columnNames: ['author_id'],
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    },
  ],
  indices: [
    // id breaks ties for keyset pagination.
    {
      name: 'ix_comments_task_id_created_at',
      columns: ['taskId', 'createdAt', 'id'],
    },
    { name: 'ix_comments_author_id', columns: ['authorId'] },
  ],
  checks: [
    { name: 'ck_comments_body_not_blank', expression: notBlank('body') },
    {
      name: 'ck_comments_body_length',
      expression: `char_length("body") <= 10000`,
    },
  ],
});
