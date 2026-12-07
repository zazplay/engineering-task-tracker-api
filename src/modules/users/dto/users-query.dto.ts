import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../common/http/page.dto.js';

export class UsersQueryDto extends PaginationQueryDto {
  /**
   * Part of the name or email, case-insensitive.
   * @example "melnyk"
   */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
