/// <reference types="vite/client" />
import { existsSync } from 'node:fs';
import { DataSource, type MigrationInterface } from 'typeorm';
import { validateEnv } from '../src/common/config/env.schema.js';
import {
  buildTypeOrmOptions,
  databaseSettingsFromEnv,
} from '../src/common/database/typeorm-options.js';
import { ENTITY_SCHEMAS } from '../src/database/entity-schemas.js';

const migrationModules = import.meta.glob<Record<string, unknown>>(
  '../src/database/migrations/*.ts',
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
    ...buildTypeOrmOptions({ ...databaseSettingsFromEnv(env), logging: false }),
    entities: ENTITY_SCHEMAS,
    migrations,
    dropSchema: true,
    migrationsRun: true,
  });
  return dataSource.initialize();
}
