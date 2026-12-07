import { ProjectRole } from '../enums/project-role.enum.js';

/**
 * Membership of a user in a project (many-to-many with a role). Identified by
 * the `(projectId, userId)` pair; changes only by role update or removal.
 */
export class ProjectMember {
  projectId: string;
  userId: string;
  role: ProjectRole;
  joinedAt: Date;
}
