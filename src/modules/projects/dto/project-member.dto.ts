import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, MaxLength, ValidateIf } from 'class-validator';
import { UserSummaryDto } from '../../users/dto/user.dto.js';
import { ProjectRole } from '../enums/project-role.enum.js';

export class ProjectMemberDto {
  user: UserSummaryDto;
  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole' })
  role: ProjectRole;
  /** `true` for the project owner (always a `manager`). */
  isOwner: boolean;
  /** @example "2026-10-08T09:15:00.000Z" */
  joinedAt: Date;
}

export class AddProjectMemberDto {
  /**
   * Email of a registered user, case-insensitive.
   * @example "taras.bondar@example.com"
   */
  @IsEmail()
  @MaxLength(254)
  email: string;

  /** Defaults to `member`. */
  @ApiPropertyOptional({ enum: ProjectRole, enumName: 'ProjectRole' })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(ProjectRole)
  role?: ProjectRole;
}

export class UpdateProjectMemberDto {
  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole' })
  @IsEnum(ProjectRole)
  role: ProjectRole;
}
