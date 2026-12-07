import { EntitySchema } from 'typeorm';
import { bigintToNumber } from '../../../common/database/schema/bigint.transformer.js';
import {
  createdAtColumn,
  notBlank,
  uuidPrimaryColumn,
} from '../../../common/database/schema/columns.js';
import { Attachment } from '../entities/attachment.entity.js';

export const AttachmentSchema = new EntitySchema<Attachment>({
  name: 'Attachment',
  target: Attachment,
  tableName: 'attachments',
  columns: {
    id: uuidPrimaryColumn('attachments'),
    taskId: { name: 'task_id', type: 'uuid', update: false },
    uploadedById: { name: 'uploaded_by_id', type: 'uuid', update: false },
    fileName: {
      name: 'file_name',
      type: 'varchar',
      length: 255,
      update: false,
    },
    contentType: {
      name: 'content_type',
      type: 'varchar',
      length: 255,
      update: false,
    },
    sizeBytes: {
      name: 'size_bytes',
      type: 'bigint',
      transformer: bigintToNumber,
      update: false,
    },
    storageKey: {
      name: 'storage_key',
      type: 'varchar',
      length: 1024,
      update: false,
    },
    createdAt: createdAtColumn,
  },
  foreignKeys: [
    {
      name: 'fk_attachments_task_id',
      target: 'Task',
      columnNames: ['task_id'],
      referencedColumnNames: ['id'],
      onDelete: 'CASCADE',
    },
    {
      name: 'fk_attachments_uploaded_by_id',
      target: 'User',
      columnNames: ['uploaded_by_id'],
      referencedColumnNames: ['id'],
      onDelete: 'RESTRICT',
    },
  ],
  uniques: [{ name: 'uq_attachments_storage_key', columns: ['storageKey'] }],
  indices: [
    {
      name: 'ix_attachments_task_id_created_at',
      columns: ['taskId', 'createdAt'],
    },
    { name: 'ix_attachments_uploaded_by_id', columns: ['uploadedById'] },
  ],
  checks: [
    {
      name: 'ck_attachments_file_name_not_blank',
      expression: notBlank('file_name'),
    },
    {
      name: 'ck_attachments_storage_key_not_blank',
      expression: notBlank('storage_key'),
    },
    {
      name: 'ck_attachments_content_type_format',
      expression: `"content_type" ~ '^[^/\\s]+/[^/\\s]+'`,
    },
    // Up to Number.MAX_SAFE_INTEGER, so mapping to a JS number is exact.
    {
      name: 'ck_attachments_size_bytes_range',
      expression: `"size_bytes" BETWEEN 0 AND 9007199254740991`,
    },
  ],
});
