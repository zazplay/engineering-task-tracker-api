import { EntitySchema } from 'typeorm';
import { ProjectMember } from '../entities/project-member.entity.js';
import { ProjectRole } from '../enums/project-role.enum.js';

export const ProjectMemberSchema = new EntitySchema<ProjectMember>({
  name: 'ProjectMember',
  target: ProjectMember,
  tableName: 'project_members',
  columns: {
    projectId: {
      name: 'project_id',
      type: 'uuid',
      primary: true,
      primaryKeyConstraintName: 'pk_project_members',
    },
    userId: {
      name: 'user_id',
      type: 'uuid',
      primary: true,
      primaryKeyConstraintName: 'pk_project_members',
    },
    role: {
      type: 'enum',
      enum: ProjectRole,
      enumName: 'project_role',
      default: ProjectRole.Member,
    },
    joinedAt: {
      name: 'joined_at',
      type: 'timestamptz',
      createDate: true,
      default: () => 'now()',
    },
  },
  foreignKeys: [
    {
      name: 'fk_project_members_project_id',
      target: 'Project',
      columnNames: ['project_id'],
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    },
    {
      name: 'fk_project_members_user_id',
      target: 'User',
      columnNames: ['user_id'],
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    },
  ],
  // The PK covers "members of a project"; this one covers "a user's projects".
  indices: [{ name: 'ix_project_members_user_id', columns: ['userId'] }],
});
