import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type { Project } from '../entities/project.entity.js';

export const PROJECTS_REPOSITORY = Symbol('PROJECTS_REPOSITORY');

export interface CreateProjectData {
  name: string;
  description: string | null;
  ownerId: string;
}

export interface UpdateProjectData {
  name?: string;
  description?: string | null;
}

export interface ProjectFilter {
  /** Only projects this user is a member of. */
  memberId: string;
  includeArchived?: boolean;
}

export interface IProjectsRepository {
  findById(id: string): Promise<Project | null>;
  /** Newest first. */
  find(filter: ProjectFilter, page: PageRequest): Promise<Page<Project>>;
  /**
   * Creates the project and adds the owner as a manager, in one transaction.
   * @throws NotFoundError USER_NOT_FOUND
   */
  create(data: CreateProjectData): Promise<Project>;
  update(id: string, data: UpdateProjectData): Promise<Project | null>;
  /**
   * Hands the project over to another member, who becomes a manager.
   * @throws BusinessRuleError NEW_OWNER_NOT_MEMBER
   */
  transferOwnership(id: string, newOwnerId: string): Promise<Project | null>;
  /** Returns false if the project doesn't exist or is already archived. */
  archive(id: string): Promise<boolean>;
  /** Deletes the project with its members, tasks, comments and attachments. */
  delete(id: string): Promise<boolean>;
}
