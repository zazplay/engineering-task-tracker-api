import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ATTACHMENTS_REPOSITORY } from './interfaces/attachments-repository.interface.js';
import { FILE_STORAGE } from './interfaces/file-storage.interface.js';
import { AttachmentSchema } from './repositories/attachment.schema.js';
import { TypeOrmAttachmentsRepository } from './repositories/typeorm-attachments.repository.js';
import { MockFileStorage } from './storage/mock-file-storage.js';
import { AttachmentsController } from './attachments.controller.js';
import { ATTACHMENTS_SERVICE } from './interfaces/attachments-service.interface.js';
import { NotImplementedAttachmentsService } from './services/not-implemented-attachments.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([AttachmentSchema])],
  controllers: [AttachmentsController],
  providers: [
    {
      provide: ATTACHMENTS_SERVICE,
      useClass: NotImplementedAttachmentsService,
    },

    {
      provide: ATTACHMENTS_REPOSITORY,
      useClass: TypeOrmAttachmentsRepository,
    },
    { provide: FILE_STORAGE, useClass: MockFileStorage },
  ],
  exports: [ATTACHMENTS_REPOSITORY, FILE_STORAGE],
})
export class AttachmentsModule {}
