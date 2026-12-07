import { ProjectRole } from '../enums/project-role.enum.js';

export class ProjectMember {
  projectId: string;
  userId: string;
  role: ProjectRole;
  joinedAt: Date;
}
