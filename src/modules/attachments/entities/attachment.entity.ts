/**
 * Metadata of a file attached to a task. The binary itself lives in file
 * storage under `storageKey`; only metadata is kept in the database.
 * Immutable once created, hence no `updatedAt`.
 */
export class Attachment {
  id: string;
  taskId: string;
  uploadedById: string;
  fileName: string;
  contentType: string;
  /**
   * Stored as `bigint` (CAD drawings can exceed 2 GiB) and converted to a
   * JavaScript number, which is exact up to 8 PiB.
   */
  sizeBytes: number;
  storageKey: string;
  createdAt: Date;
}
