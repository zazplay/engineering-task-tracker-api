import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/page.dto.js';
import { ToBoolean } from '../../../common/http/query-transforms.js';
import { UserSummaryDto } from '../../users/dto/user.dto.js';
import { ProjectRole } from '../enums/project-role.enum.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ProjectDto {
  /** @example "22222222-2222-4222-8222-000000000001" */
  id: string;
  /** @example "Dnipro pedestrian bridge" */
  name: string;
  /** @example "Cable-stayed pedestrian bridge, 320 m span." */
  description: string | null;
  owner: UserSummaryDto;
  /** Role of the current user in this project. */
  @ApiProperty({ enum: ProjectRole, enumName: 'ProjectRole' })
  myRole: ProjectRole;
  /** Archived projects are read-only; `null` while active. */
  @ApiProperty({ type: Date, nullable: true, example: null })
  archivedAt: Date | null;
  /** @example "2026-10-08T09:15:00.000Z" */
  createdAt: Date;
  /** @example "2026-12-01T14:42:00.000Z" */
  updatedAt: Date;
}

export class CreateProjectDto {
  /** @example "Dnipro pedestrian bridge" */
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name: string;

  /** @example "Cable-stayed pedestrian bridge, 320 m span." */
  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;
}

/** Only the fields that are sent are changed; `description: null` clears it. */
export class UpdateProjectDto {
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string | null;
}

export class TransferOwnershipDto {
  /**
   * Must already be a member of the project; becomes a manager.
   * @example "11111111-1111-4111-8111-000000000002"
   */
  @IsUUID()
  newOwnerId: string;
}

export class ProjectsQueryDto extends PaginationQueryDto {
  /** Include archived projects. @example false */
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  includeArchived?: boolean;
}
