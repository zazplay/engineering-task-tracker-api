import { AuditableEntity } from '../../../common/entities/auditable.entity.js';

export class User extends AuditableEntity {
  /** Unique; always stored in lower case, so comparison is case-insensitive. */
  email: string;
  fullName: string;
  /**
   * scrypt hash of the password (salt included); the plain password is never
   * stored. Internal: never exposed through the API.
   */
  passwordHash: string;
}
