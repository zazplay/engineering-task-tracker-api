import type { INestApplication } from '@nestjs/common';

export function applyGlobalPrefix(app: INestApplication): void {
  app.setGlobalPrefix('api', { exclude: ['health', 'ready'] });
}
