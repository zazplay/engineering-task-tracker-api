import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  /**
   * 1-based page number.
   * @example 1
   */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  /**
   * Items per page.
   * @example 20
   */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize: number = 20;
}

export class PageDto<T> {
  // The item schema is set per endpoint by @ApiPageResponse.
  @ApiProperty({ type: 'array', items: { type: 'object' } })
  items: T[];
  /** Total number of items across all pages. @example 42 */
  total: number;
  /** @example 1 */
  page: number;
  /** @example 20 */
  pageSize: number;
}
