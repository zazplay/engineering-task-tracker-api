import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiNoContentResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUserId } from '../../common/auth/current-user.decorator.js';
import {
  ApiErrors,
  ApiPageResponse,
} from '../../common/http/api-responses.decorator.js';
import {
  PaginationQueryDto,
  type PageDto,
} from '../../common/http/page.dto.js';
import { BEARER_AUTH } from '../../common/swagger/swagger.setup.js';
import { AttachmentDto } from './dto/attachment.dto.js';
import {
  ATTACHMENTS_SERVICE,
  type IAttachmentsService,
} from './interfaces/attachments-service.interface.js';

// Files are buffered in memory: keep the limit low until real storage exists.
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const TASK_NOT_FOUND = {
  404: 'Task not found or not in your projects (`TASK_NOT_FOUND`)',
};
const ATTACHMENT_NOT_FOUND = {
  404: 'Attachment not found (`ATTACHMENT_NOT_FOUND`)',
};

interface MultipartFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

@ApiTags('Attachments')
@ApiBearerAuth(BEARER_AUTH)
@ApiErrors({
  401: 'Missing or invalid access token',
  501: 'Not implemented yet',
})
@Controller()
export class AttachmentsController {
  constructor(
    @Inject(ATTACHMENTS_SERVICE)
    private readonly attachments: IAttachmentsService,
  ) {}

  @Get('tasks/:taskId/attachments')
  @ApiOperation({
    summary: 'List task attachments',
    description: 'Oldest first.',
  })
  @ApiPageResponse(AttachmentDto)
  @ApiErrors({ 400: 'taskId is not a UUID', ...TASK_NOT_FOUND })
  list(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Query() query: PaginationQueryDto,
  ): Promise<PageDto<AttachmentDto>> {
    return this.attachments.list(userId, taskId, query);
  }

  @Post('tasks/:taskId/attachments')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_FILE_SIZE, files: 1 } }),
  )
  @ApiOperation({
    summary: 'Upload an attachment',
    description:
      '`multipart/form-data` with one `file` field, up to 25 MB. Managers and members. File storage is mocked: only metadata is kept.',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiErrors({
    400: 'Send a non-empty file in the `file` field (`FILE_REQUIRED`, `FILE_EMPTY`)',
    403: 'Viewers can’t upload (`FORBIDDEN`)',
    ...TASK_NOT_FOUND,
    413: 'The file is larger than 25 MB (`PAYLOAD_TOO_LARGE`)',
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  upload(
    @CurrentUserId() userId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @UploadedFile() file: MultipartFile | undefined,
  ): Promise<AttachmentDto> {
    if (!file) {
      throw new BadRequestException({
        code: 'FILE_REQUIRED',
        message: 'Send the file in the `file` field',
      });
    }
    if (file.size === 0) {
      throw new BadRequestException({
        code: 'FILE_EMPTY',
        message: 'The file is empty',
      });
    }
    return this.attachments.upload(userId, taskId, {
      fileName: file.originalname,
      contentType: file.mimetype,
      sizeBytes: file.size,
      content: file.buffer,
    });
  }

  @Get('attachments/:attachmentId')
  @ApiOperation({
    summary: 'Get an attachment',
    description: 'Metadata with a temporary `downloadUrl`.',
  })
  @ApiErrors({ 400: 'attachmentId is not a UUID', ...ATTACHMENT_NOT_FOUND })
  get(
    @CurrentUserId() userId: string,
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
  ): Promise<AttachmentDto> {
    return this.attachments.get(userId, attachmentId);
  }

  @Delete('attachments/:attachmentId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete an attachment',
    description: 'Uploader or a project manager. Removes the stored file too.',
  })
  @ApiNoContentResponse({ description: 'Deleted' })
  @ApiErrors({
    400: 'Invalid id in the path',
    403: 'Only the uploader or a manager can delete the file (`FORBIDDEN`)',
    ...ATTACHMENT_NOT_FOUND,
    422: 'The project is archived (`PROJECT_ARCHIVED`)',
  })
  delete(
    @CurrentUserId() userId: string,
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
  ): Promise<void> {
    return this.attachments.delete(userId, attachmentId);
  }
}
