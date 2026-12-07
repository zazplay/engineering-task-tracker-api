import type {
  PageDto,
  PaginationQueryDto,
} from '../../../common/http/page.dto.js';
import type { AttachmentDto, UploadedFileData } from '../dto/attachment.dto.js';

export const ATTACHMENTS_SERVICE = Symbol('ATTACHMENTS_SERVICE');

export interface IAttachmentsService {
  /** Oldest first. */
  list(
    userId: string,
    taskId: string,
    query: PaginationQueryDto,
  ): Promise<PageDto<AttachmentDto>>;
  /** Stores the file (mocked) and its metadata. Managers and members. */
  upload(
    userId: string,
    taskId: string,
    file: UploadedFileData,
  ): Promise<AttachmentDto>;
  get(userId: string, attachmentId: string): Promise<AttachmentDto>;
  /** Uploader or a project manager. */
  delete(userId: string, attachmentId: string): Promise<void>;
}
