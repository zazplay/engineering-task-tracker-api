import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { AttachmentDto } from '../dto/attachment.dto.js';
import type { IAttachmentsService } from '../interfaces/attachments-service.interface.js';

@Injectable()
export class NotImplementedAttachmentsService implements IAttachmentsService {
  list(): Promise<AttachmentDto[]> {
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
