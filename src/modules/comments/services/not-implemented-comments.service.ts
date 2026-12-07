import { Injectable } from '@nestjs/common';
import { notImplemented } from '../../../common/http/not-implemented.js';
import type { PageDto } from '../../../common/http/page.dto.js';
import type { CommentDto } from '../dto/comment.dto.js';
import type { ICommentsService } from '../interfaces/comments-service.interface.js';

@Injectable()
export class NotImplementedCommentsService implements ICommentsService {
  list(): Promise<PageDto<CommentDto>> {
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
