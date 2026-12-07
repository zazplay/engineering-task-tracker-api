import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/**
 * Id of the authenticated user (JWT `sub`). `undefined` until token
 * verification is implemented: BearerTokenGuard only checks the header.
 */
export const CurrentUserId = createParamDecorator(
  (_: unknown, context: ExecutionContext): string | undefined =>
    context.switchToHttp().getRequest<Request & { user?: { sub?: string } }>()
      .user?.sub,
);
