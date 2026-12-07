import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

// Five sign-in attempts per minute for each IP and email pair.
export const LOGIN_THROTTLE = { ttl: 60_000, limit: 5 };

@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected getTracker(request: Record<string, any>): Promise<string> {
    const email = String(request.body?.email ?? '').toLowerCase();
    return Promise.resolve(`${request.ip}:${email}`);
  }
}
