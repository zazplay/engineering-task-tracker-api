import { AuditableEntity } from '../../../common/entities/auditable.entity.js';

export class User extends AuditableEntity {
  // Stored lower-cased.
  email: string;
  fullName: string;
  passwordHash: string;
}
