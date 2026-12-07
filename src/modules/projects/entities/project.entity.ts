import { BaseEntity } from '../../../common/entities/base.entity.js';

export class Project extends BaseEntity {
  /** Short human-readable code, unique across the system (e.g. `BRDG`). */
  key: string;
  name: string;
  description: string | null;
  ownerId: string;
  /** Set when the project is archived; archived projects are read-only. */
  archivedAt: Date | null;
}
