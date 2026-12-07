import type { EntitySchema, EntityManager, ObjectLiteral } from 'typeorm';
import { AttachmentSchema } from '../../modules/attachments/repositories/attachment.schema.js';
import { CommentSchema } from '../../modules/comments/repositories/comment.schema.js';
import { ProjectMemberSchema } from '../../modules/projects/repositories/project-member.schema.js';
import { ProjectSchema } from '../../modules/projects/repositories/project.schema.js';
import { TaskSchema } from '../../modules/tasks/repositories/task.schema.js';
import { UserSchema } from '../../modules/users/repositories/user.schema.js';
import { ScryptPasswordHasher } from '../../common/security/scrypt-password-hasher.js';
import dataSource from '../data-source.js';
import {
  SEED_PASSWORD,
  attachmentRows,
  commentRows,
  memberRows,
  projectRows,
  taskRows,
  userRows,
} from './seed-data.js';

// Seeded rows are created in the past and never edited since.
function withUpdatedAt<T extends ObjectLiteral>(
  schema: EntitySchema<T>,
  row: T,
): T {
  const hasUpdatedAt = 'updatedAt' in schema.options.columns;
  return hasUpdatedAt && row.createdAt && !row.updatedAt
    ? { ...row, updatedAt: row.createdAt }
    : row;
}

// Idempotent: rows that already exist (same id) are left untouched.
async function insertMissing<T extends ObjectLiteral>(
  manager: EntityManager,
  schema: EntitySchema<T>,
  rows: T[],
): Promise<number> {
  const result = await manager
    .createQueryBuilder()
    .insert()
    .into(schema)
    .values(rows.map((row) => withUpdatedAt(schema, row)))
    .orIgnore()
    .execute();
  // RETURNING yields only the rows that were actually inserted.
  return (result.raw as unknown[]).length;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to seed a production database');
  }
  await dataSource.initialize();
  const hasher = new ScryptPasswordHasher();
  const passwordHash = await hasher.hash(SEED_PASSWORD);

  const counts = await dataSource.transaction(async (manager) => ({
    users: await insertMissing(
      manager,
      UserSchema,
      userRows.map((user) => ({
        ...user,
        passwordHash,
        deactivatedAt: null,
      })) as never,
    ),
    projects: await insertMissing(manager, ProjectSchema, projectRows as never),
    members: await insertMissing(
      manager,
      ProjectMemberSchema,
      memberRows as never,
    ),
    tasks: await insertMissing(manager, TaskSchema, taskRows as never),
    comments: await insertMissing(manager, CommentSchema, commentRows as never),
    attachments: await insertMissing(
      manager,
      AttachmentSchema,
      attachmentRows as never,
    ),
  }));

  await dataSource.destroy();
  console.log('Seed complete, rows inserted:', counts);
}

await seed();
