import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import {
  BusinessRuleError,
  ConflictError,
  DomainError,
  NotFoundError,
} from '../errors/domain-errors.js';
import { DEFAULT_ERROR_CODES } from './error-codes.js';
import type { ErrorResponseDto } from './error-response.dto.js';

function domainStatus(error: DomainError): number {
  if (error instanceof NotFoundError) return HttpStatus.NOT_FOUND;
  if (error instanceof ConflictError) return HttpStatus.CONFLICT;
  if (error instanceof BusinessRuleError) {
    return HttpStatus.UNPROCESSABLE_ENTITY;
  }
  return HttpStatus.BAD_REQUEST;
}

// Every error leaves the API as ErrorResponseDto.
@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toBody(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(body.statusCode)
      .json(body);
  }

  private toBody(exception: unknown): ErrorResponseDto {
    if (exception instanceof DomainError) {
      return {
        statusCode: domainStatus(exception),
        code: exception.code,
        message: exception.message,
      };
    }
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      const response = exception.getResponse();
      const custom =
        typeof response === 'object'
          ? (response as Partial<ErrorResponseDto>)
          : {};
      return {
        statusCode,
        code:
          custom.code ??
          DEFAULT_ERROR_CODES[statusCode] ??
          (HttpStatus[statusCode] as string | undefined) ??
          'ERROR',
        message: Array.isArray(custom.message)
          ? (custom.message as string[]).join('; ')
          : typeof custom.message === 'string'
            ? custom.message
            : exception.message,
        ...(custom.details && { details: custom.details }),
      };
    }
    this.logger.error(exception);
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_ERROR',
      message: 'Unexpected error',
    };
  }
}
