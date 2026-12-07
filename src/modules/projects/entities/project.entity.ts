import { AuditableEntity } from '../../../common/entities/auditable.entity.js';

export class Project extends AuditableEntity {
  name: string;
  description: string | null;
  ownerId: string;
  archivedAt: Date | null;
}
