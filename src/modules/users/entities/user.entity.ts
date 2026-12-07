import { BaseEntity } from '../../../common/entities/base.entity.js';

export class User extends BaseEntity {
  /** Unique, compared case-insensitively. */
  email: string;
  fullName: string;
  /**
   * scrypt hash of the password (salt included); the plain password is never
   * stored. Internal: never exposed through the API.
   */
  passwordHash: string;
}
