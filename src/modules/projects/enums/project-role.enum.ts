/**
 * Role of a member inside a single project. Ownership is not a role: the
 * single owner is `Project.ownerId` (and is also a member, as `Manager`).
 */
export enum ProjectRole {
  Manager = 'manager',
  Member = 'member',
  Viewer = 'viewer',
}
