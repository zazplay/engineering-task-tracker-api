import { ApiProperty } from '@nestjs/swagger';
import { UserSummaryDto } from '../../users/dto/user.dto.js';

export class AttachmentDto {
  /** @example "55555555-5555-4555-8555-000000000002" */
  id: string;
  /** @example "33333333-3333-4333-8333-000000000002" */
  taskId: string;
  /** @example "pier-foundations-v2.dwg" */
  fileName: string;
  /** @example "image/vnd.dwg" */
  contentType: string;
  @ApiProperty({
    type: 'integer',
    example: 18734592,
    description: 'Size in bytes.',
  })
  sizeBytes: number;
  uploadedBy: UserSummaryDto;
  /**
   * Temporary link to download the file.
   * @example "https://files.example.com/tasks/33333333-3333-4333-8333-000000000002/pier-foundations-v2.dwg"
   */
  downloadUrl: string;
  /** @example "2026-10-08T09:15:00.000Z" */
  createdAt: Date;
}

/** The uploaded file as the service receives it. */
export interface UploadedFileData {
  fileName: string;
  contentType: string;
  sizeBytes: number;
  content: Buffer;
}
