import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ATTACHMENTS_REPOSITORY } from './interfaces/attachments-repository.interface.js';
import { FILE_STORAGE } from './interfaces/file-storage.interface.js';
import { AttachmentSchema } from './repositories/attachment.schema.js';
import { TypeOrmAttachmentsRepository } from './repositories/typeorm-attachments.repository.js';
import { MockFileStorage } from './storage/mock-file-storage.js';

@Module({
  imports: [TypeOrmModule.forFeature([AttachmentSchema])],
  providers: [
    {
      provide: ATTACHMENTS_REPOSITORY,
      useClass: TypeOrmAttachmentsRepository,
    },
    { provide: FILE_STORAGE, useClass: MockFileStorage },
  ],
  exports: [ATTACHMENTS_REPOSITORY, FILE_STORAGE],
})
export class AttachmentsModule {}
