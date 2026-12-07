import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { UserSummaryDto } from '../../users/dto/user.dto.js';
import { ProjectRole } from '../enums/project-role.enum.js';

export class ProjectMemberDto {
  user: UserSummaryDto;
  role: ProjectRole;
  /** `true` for the project owner (always a `manager`). */
  isOwner: boolean;
  joinedAt: Date;
}

export class AddProjectMemberDto {
  /** @example "11111111-1111-4111-8111-000000000004" */
  @IsUUID()
  userId: string;

  /** Defaults to `member`. */
  @IsOptional()
  @IsEnum(ProjectRole)
  role?: ProjectRole;
}

export class UpdateProjectMemberDto {
  @IsEnum(ProjectRole)
  role: ProjectRole;
}
