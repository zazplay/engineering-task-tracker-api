import { AuditableEntity } from '../../../common/entities/auditable.entity.js';

export class Project extends AuditableEntity {
  name: string;
  description: string | null;
  /** The single owner; the only source of truth for project ownership. */
  ownerId: string;
  /** Set when the project is archived; archived projects are read-only. */
  archivedAt: Date | null;
}
