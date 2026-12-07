import { NotImplementedException } from '@nestjs/common';

// Business logic is out of scope of the assignment: services are contracts.
export function notImplemented<T>(): Promise<T> {
  return Promise.reject(
    new NotImplementedException({
      code: 'NOT_IMPLEMENTED',
      message: 'Not implemented yet: this endpoint is a contract',
    }),
  );
}
