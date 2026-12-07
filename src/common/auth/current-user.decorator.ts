import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';

/**
 * Id of the authenticated user, taken from the JWT `sub` claim that an auth
 * guard puts on the request. Authentication itself is not implemented.
 */
export const CurrentUserId = createParamDecorator(
  (_: unknown, context: ExecutionContext): string | undefined =>
    context.switchToHttp().getRequest<Request & { user?: { sub?: string } }>()
      .user?.sub,
);
