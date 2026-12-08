import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type {
  AddProjectMemberDto,
  ProjectMemberDto,
  UpdateProjectMemberDto,
} from '../dto/project-member.dto.js';

export const PROJECT_MEMBERS_SERVICE = Symbol('PROJECT_MEMBERS_SERVICE');

export interface IProjectMembersService {
  list(
    userId: string,
    projectId: string,
    query: PageRequest,
  ): Promise<Page<ProjectMemberDto>>;
  /** Managers only. */
  add(
    userId: string,
    projectId: string,
    dto: AddProjectMemberDto,
  ): Promise<ProjectMemberDto>;
  /** Managers only; the owner stays a manager. */
  updateRole(
    userId: string,
    projectId: string,
    memberId: string,
    dto: UpdateProjectMemberDto,
  ): Promise<ProjectMemberDto>;
  /** Managers, or members removing themselves. Their tasks become unassigned. */
  remove(userId: string, projectId: string, memberId: string): Promise<void>;
}
