import { ApiProperty } from '@nestjs/swagger';

export class ErrorDetailDto {
  /** @example "title" */
  field: string;
  /** @example "title must be shorter than or equal to 255 characters" */
  message: string;
}

/** Body of every error response. */
export class ErrorResponseDto {
  @ApiProperty({ type: 'integer', example: 404 })
  statusCode: number;
  /**
   * Stable, machine-readable code; safe to branch on in the client.
   * @example "PROJECT_NOT_FOUND"
   */
  code: string;
  /** @example "Project not found" */
  message: string;
  /** Per-field problems when the request body or query fails validation. */
  details?: ErrorDetailDto[];
}
