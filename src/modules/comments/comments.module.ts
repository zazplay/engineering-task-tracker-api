import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { COMMENTS_REPOSITORY } from './interfaces/comments-repository.interface.js';
import { CommentSchema } from './repositories/comment.schema.js';
import { TypeOrmCommentsRepository } from './repositories/typeorm-comments.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([CommentSchema])],
  providers: [
    { provide: COMMENTS_REPOSITORY, useClass: TypeOrmCommentsRepository },
  ],
  exports: [COMMENTS_REPOSITORY],
})
export class CommentsModule {}
