import type { Page, PageRequest } from '../../../common/pagination/page.js';
import type { Attachment } from '../entities/attachment.entity.js';

export const ATTACHMENTS_REPOSITORY = Symbol('ATTACHMENTS_REPOSITORY');

export type CreateAttachmentData = Omit<Attachment, 'id' | 'createdAt'>;

export interface IAttachmentsRepository {
  findById(id: string): Promise<Attachment | null>;
  /** Oldest first. */
  findByTask(taskId: string, page: PageRequest): Promise<Page<Attachment>>;
  /**
   * @throws NotFoundError TASK_NOT_FOUND | USER_NOT_FOUND
   * @throws ConflictError STORAGE_KEY_TAKEN
   */
  create(data: CreateAttachmentData): Promise<Attachment>;
  delete(id: string): Promise<boolean>;
}
