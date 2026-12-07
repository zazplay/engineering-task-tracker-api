import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type { ProjectMember } from '../entities/project-member.entity.js';
import type { ProjectRole } from '../enums/project-role.enum.js';

export const PROJECT_MEMBERS_REPOSITORY = Symbol('PROJECT_MEMBERS_REPOSITORY');

export interface IProjectMembersRepository {
  find(projectId: string, userId: string): Promise<ProjectMember | null>;
  /** In order of joining. */
  findByProject(
    projectId: string,
    page: PageRequest,
  ): Promise<Page<ProjectMember>>;
  /**
   * @throws ConflictError ALREADY_MEMBER
   * @throws NotFoundError PROJECT_NOT_FOUND | USER_NOT_FOUND
   */
  add(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember>;
  updateRole(
    projectId: string,
    userId: string,
    role: ProjectRole,
  ): Promise<ProjectMember | null>;
  /**
   * The member's tasks in this project become unassigned.
   * @throws BusinessRuleError OWNER_CANNOT_LEAVE
   */
  remove(projectId: string, userId: string): Promise<boolean>;
}
