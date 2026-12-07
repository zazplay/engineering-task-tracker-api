import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { COMMENTS_REPOSITORY } from './interfaces/comments-repository.interface.js';
import { CommentSchema } from './repositories/comment.schema.js';
import { TypeOrmCommentsRepository } from './repositories/typeorm-comments.repository.js';
import { CommentsController } from './comments.controller.js';
import { COMMENTS_SERVICE } from './interfaces/comments-service.interface.js';
import { NotImplementedCommentsService } from './services/not-implemented-comments.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([CommentSchema])],
  controllers: [CommentsController],
  providers: [
    { provide: COMMENTS_SERVICE, useClass: NotImplementedCommentsService },

    { provide: COMMENTS_REPOSITORY, useClass: TypeOrmCommentsRepository },
  ],
  exports: [COMMENTS_REPOSITORY],
})
export class CommentsModule {}
