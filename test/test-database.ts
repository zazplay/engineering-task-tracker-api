/// <reference types="vite/client" />
import { existsSync } from 'node:fs';
import { DataSource, type MigrationInterface } from 'typeorm';
import { validateEnv } from '../src/common/config/env.schema.js';
import { buildTypeOrmOptions } from '../src/common/database/typeorm-options.js';

const migrationModules = import.meta.glob<Record<string, unknown>>(
  '../src/common/database/migrations/*.ts',
  { eager: true },
);
const migrations = Object.values(migrationModules).flatMap(
  (module) => Object.values(module) as (new () => MigrationInterface)[],
);

/** A clean database with all migrations applied. */
export async function createTestDataSource(): Promise<DataSource> {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const env = validateEnv({
    ...process.env,
    DATABASE_NAME: process.env.TEST_DATABASE_NAME ?? 'task_tracker_test',
  });
  const dataSource = new DataSource({
    ...buildTypeOrmOptions({
      host: env.DATABASE_HOST,
      port: env.DATABASE_PORT,
      user: env.DATABASE_USER,
      password: env.DATABASE_PASSWORD,
      name: env.DATABASE_NAME,
      ssl: env.DATABASE_SSL,
      sslAllowSelfSigned: env.DATABASE_SSL_ALLOW_SELF_SIGNED,
      logging: false,
    }),
    migrations,
    dropSchema: true,
    migrationsRun: true,
  });
  return dataSource.initialize();
}
