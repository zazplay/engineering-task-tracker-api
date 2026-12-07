import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { UserSummaryDto } from '../../users/dto/user.dto.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CommentDto {
  /** @example "44444444-4444-4444-8444-000000000001" */
  id: string;
  /** @example "33333333-3333-4333-8333-000000000001" */
  taskId: string;
  author: UserSummaryDto;
  /** @example "Wind loads are done, working on pedestrian crowd loading." */
  body: string;
  /** `true` if the comment was edited after posting. */
  isEdited: boolean;
  /** @example "2026-10-08T09:15:00.000Z" */
  createdAt: Date;
  /** @example "2026-12-01T14:42:00.000Z" */
  updatedAt: Date;
}

export class CreateCommentDto {
  /** @example "Use the 5 kN/m² crowd load from the updated code." */
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  body: string;
}

export class UpdateCommentDto extends CreateCommentDto {}
