/**
 * Metadata of a file attached to a task. The binary itself lives in file
 * storage under `storageKey`; only metadata is kept in the database.
 */
export class Attachment {
  id: string;
  taskId: string;
  uploadedById: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  storageKey: string;
  createdAt: Date;
}
