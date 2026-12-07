import { ApiProperty } from '@nestjs/swagger';
/** Short user reference embedded in other resources. */
export class UserSummaryDto {
  /** @example "11111111-1111-4111-8111-000000000002" */
  id: string;
  /** @example "Andrii Melnyk" */
  fullName: string;
  /** @example "andrii.melnyk@example.com" */
  email: string;
}

export class UserDto extends UserSummaryDto {
  /** Deactivated users can't sign in; `null` while active. */
  @ApiProperty({ type: Date, nullable: true, example: null })
  deactivatedAt: Date | null;
  /** @example "2026-10-08T09:15:00.000Z" */
  createdAt: Date;
}
