import { QueryFailedError } from 'typeorm';

/**
 * Rethrows a constraint violation as the error registered for that constraint
 * name; anything else is rethrown unchanged.
 */
export function rethrowConstraintError(
  error: unknown,
  byConstraint: Record<string, () => Error>,
): never {
  if (error instanceof QueryFailedError) {
    const constraint = (error.driverError as { constraint?: string })
      .constraint;
    const toError = constraint ? byConstraint[constraint] : undefined;
    if (toError) throw toError();
  }
  throw error;
}
