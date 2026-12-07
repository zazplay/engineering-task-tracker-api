import type { PageDto } from '../../../common/http/page.dto.js';
import type {
  CreateProjectDto,
  ProjectDto,
  ProjectsQueryDto,
  TransferOwnershipDto,
  UpdateProjectDto,
} from '../dto/project.dto.js';

export const PROJECTS_SERVICE = Symbol('PROJECTS_SERVICE');

// `userId` is the acting user: every method checks their access.
export interface IProjectsService {
  /** Projects the user is a member of. */
  list(userId: string, query: ProjectsQueryDto): Promise<PageDto<ProjectDto>>;
  /** The creator becomes the owner. */
  create(userId: string, dto: CreateProjectDto): Promise<ProjectDto>;
  get(userId: string, projectId: string): Promise<ProjectDto>;
  /** Managers only. */
  update(
    userId: string,
    projectId: string,
    dto: UpdateProjectDto,
  ): Promise<ProjectDto>;
  /** Managers only. */
  archive(userId: string, projectId: string): Promise<ProjectDto>;
  /** Owner only. */
  transferOwnership(
    userId: string,
    projectId: string,
    dto: TransferOwnershipDto,
  ): Promise<ProjectDto>;
  /** Owner only. */
  delete(userId: string, projectId: string): Promise<void>;
}
