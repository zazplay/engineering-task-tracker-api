import type { EntitySchema } from 'typeorm';
import { AttachmentSchema } from '../../modules/attachments/repositories/attachment.schema.js';
import { CommentSchema } from '../../modules/comments/repositories/comment.schema.js';
import { ProjectMemberSchema } from '../../modules/projects/repositories/project-member.schema.js';
import { ProjectSchema } from '../../modules/projects/repositories/project.schema.js';
import { TaskSchema } from '../../modules/tasks/repositories/task.schema.js';
import { UserSchema } from '../../modules/users/repositories/user.schema.js';

// Used by both the app and the migrations CLI.
export const ENTITY_SCHEMAS = [
  UserSchema,
  ProjectSchema,
  ProjectMemberSchema,
  TaskSchema,
  CommentSchema,
  AttachmentSchema,
] as EntitySchema[];
