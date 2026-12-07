export class Attachment {
  id: string;
  taskId: string;
  uploadedById: string;
  fileName: string;
  contentType: string;
  // bigint in the DB: drawings can be over 2 GB.
  sizeBytes: number;
  storageKey: string;
  createdAt: Date;
}
