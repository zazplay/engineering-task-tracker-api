import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { Page } from '../../../common/pagination/page.js';
import type { CommentDto } from '../dto/comment.dto.js';
import type { ICommentsService } from '../interfaces/comments-service.interface.js';

@Injectable()
export class NotImplementedCommentsService implements ICommentsService {
  list(): Promise<Page<CommentDto>> {
    return notImplemented();
  }

  create(): Promise<CommentDto> {
    return notImplemented();
  }

  update(): Promise<CommentDto> {
    return notImplemented();
  }

  delete(): Promise<void> {
    return notImplemented();
  }
}
