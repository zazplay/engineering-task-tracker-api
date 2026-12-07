import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowConstraintError } from '../../../common/database/pg-errors.js';
import {
  ConflictError,
  NotFoundError,
} from '../../../common/errors/domain-errors.js';
import { Attachment } from '../entities/attachment.entity.js';
import type {
  CreateAttachmentData,
  IAttachmentsRepository,
} from '../interfaces/attachments-repository.interface.js';
import { AttachmentSchema } from './attachment.schema.js';

@Injectable()
export class TypeOrmAttachmentsRepository implements IAttachmentsRepository {
  constructor(
    @InjectRepository(AttachmentSchema)
    private readonly attachments: Repository<Attachment>,
  ) {}

  findById(id: string): Promise<Attachment | null> {
    return this.attachments.findOneBy({ id });
  }

  findByTask(taskId: string): Promise<Attachment[]> {
    return this.attachments.find({
      where: { taskId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }

  async create(data: CreateAttachmentData): Promise<Attachment> {
    try {
      return await this.attachments.save(this.attachments.create(data));
    } catch (error) {
      rethrowConstraintError(error, {
        fk_attachments_task_id: () =>
          new NotFoundError('TASK_NOT_FOUND', 'Task not found'),
        fk_attachments_uploaded_by_id: () =>
          new NotFoundError('USER_NOT_FOUND', 'Uploader not found'),
        uq_attachments_storage_key: () =>
          new ConflictError(
            'STORAGE_KEY_TAKEN',
            'A file is already stored under this key',
          ),
      });
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.attachments.delete({ id });
    return Boolean(result.affected);
  }
}
