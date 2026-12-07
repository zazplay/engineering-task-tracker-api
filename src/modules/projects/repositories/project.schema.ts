import { EntitySchema } from 'typeorm';
import {
  auditableColumns,
  notBlank,
} from '../../../common/database/schema/columns.js';
import { Project } from '../entities/project.entity.js';

export const ProjectSchema = new EntitySchema<Project>({
  name: 'Project',
  target: Project,
  tableName: 'projects',
  columns: {
    ...auditableColumns('projects'),
    name: { type: 'varchar', length: 200 },
    description: { type: 'text', nullable: true },
    ownerId: { name: 'owner_id', type: 'uuid' },
    archivedAt: { name: 'archived_at', type: 'timestamptz', nullable: true },
  },
  foreignKeys: [
    {
      name: 'fk_projects_owner_id',
      target: 'User',
      columnNames: ['owner_id'],
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    },
    {
      // The owner is always a member. Deferred: the project and the owner's
      // membership are inserted in one transaction.
      name: 'fk_projects_owner_membership',
      target: 'ProjectMember',
      columnNames: ['id', 'owner_id'],
      referencedColumnNames: ['projectId', 'userId'],
      onDelete: 'NO ACTION',
      deferrable: 'INITIALLY DEFERRED',
    },
  ],
  indices: [{ name: 'ix_projects_owner_id', columns: ['ownerId'] }],
  checks: [
    { name: 'ck_projects_name_not_blank', expression: notBlank('name') },
    {
      name: 'ck_projects_archived_after_created',
      expression: `"archived_at" IS NULL OR "archived_at" >= "created_at"`,
    },
  ],
});
