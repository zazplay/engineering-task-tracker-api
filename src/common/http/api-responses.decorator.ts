import { applyDecorators, type Type } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOkResponse,
  ApiResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { DEFAULT_ERROR_CODES } from './error-codes.js';
import { ErrorResponseDto } from './error-response.dto.js';
import { NOT_IMPLEMENTED_MESSAGE } from './not-implemented.js';
import { PageDto } from './page.dto.js';

// What the API actually returns for the documented status.
function errorExample(statusCode: number, code: string, description: string) {
  if (statusCode === 501) {
    return { statusCode, code, message: NOT_IMPLEMENTED_MESSAGE };
  }
  if (code === 'VALIDATION_FAILED' && /UUID|path/.test(description)) {
    return {
      statusCode,
      code,
      message: 'Validation failed (uuid is expected)',
    };
  }
  if (code === 'VALIDATION_FAILED') {
    return {
      statusCode,
      code,
      message: 'Request validation failed',
      details: [
        {
          field: 'title',
          message: 'title must be shorter than or equal to 255 characters',
        },
      ],
    };
  }
  return { statusCode, code, message: description.split(' (`')[0] };
}

/**
 * Documents error responses: `{ 404: 'Project not found (`PROJECT_NOT_FOUND`)' }`.
 * The first code in backticks becomes the example's `code`.
 */
export function ApiErrors(errors: Record<number, string>) {
  return applyDecorators(
    ...Object.entries(errors).map(([status, description]) => {
      const statusCode = Number(status);
      const code =
        /`([A-Z_]+)`/.exec(description)?.[1] ?? DEFAULT_ERROR_CODES[statusCode];
      return ApiResponse({
        status: statusCode,
        description,
        type: ErrorResponseDto,
        example: errorExample(statusCode, code, description),
      });
    }),
  );
}

/** 200 with `{ items: Model[], total, page, pageSize }`. */
export function ApiPageResponse(model: Type, description?: string) {
  return applyDecorators(
    ApiExtraModels(PageDto, model),
    ApiOkResponse({
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(PageDto) },
          {
            properties: {
              items: { type: 'array', items: { $ref: getSchemaPath(model) } },
            },
          },
        ],
      },
    }),
  );
}
