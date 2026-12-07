import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../config/env.schema.js';
import { buildTypeOrmOptions } from './typeorm-options.js';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        ...buildTypeOrmOptions({
          host: config.get('DATABASE_HOST', { infer: true }),
          port: config.get('DATABASE_PORT', { infer: true }),
          user: config.get('DATABASE_USER', { infer: true }),
          password: config.get('DATABASE_PASSWORD', { infer: true }),
          name: config.get('DATABASE_NAME', { infer: true }),
          ssl: config.get('DATABASE_SSL', { infer: true }),
          sslAllowSelfSigned: config.get('DATABASE_SSL_ALLOW_SELF_SIGNED', {
            infer: true,
          }),
          logging: config.get('DATABASE_LOGGING', { infer: true }),
        }),
        // Each feature module registers its own schemas via forFeature().
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
