import { NotImplementedException } from '@nestjs/common';

export const NOT_IMPLEMENTED_MESSAGE =
  'Not implemented yet: this endpoint is a contract';

// Business logic is out of scope of the assignment: services are contracts.
export function notImplemented<T>(): Promise<T> {
  return Promise.reject(
    new NotImplementedException({
      code: 'NOT_IMPLEMENTED',
      message: NOT_IMPLEMENTED_MESSAGE,
    }),
  );
}
