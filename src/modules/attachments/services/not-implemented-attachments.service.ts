import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { Page } from '../../../common/pagination/page.js';
import type { AttachmentDto } from '../dto/attachment.dto.js';
import type { IAttachmentsService } from '../interfaces/attachments-service.interface.js';

@Injectable()
export class NotImplementedAttachmentsService implements IAttachmentsService {
  list(): Promise<Page<AttachmentDto>> {
    return notImplemented();
  }

  upload(): Promise<AttachmentDto> {
    return notImplemented();
  }

  get(): Promise<AttachmentDto> {
    return notImplemented();
  }

  delete(): Promise<void> {
    return notImplemented();
  }
}
