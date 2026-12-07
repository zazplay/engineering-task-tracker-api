import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { ENTITY_SCHEMAS } from './entity-schemas.js';

export interface DatabaseSettings {
  host: string;
  port: number;
  user: string;
  password: string;
  name: string;
  ssl: boolean;
  sslAllowSelfSigned: boolean;
  logging: boolean;
}

/**
 * Single source of TypeORM options, shared by the Nest application and the
 * TypeORM CLI (`data-source.ts`), so migrations run against exactly the same
 * configuration as the app.
 */
export function buildTypeOrmOptions(db: DatabaseSettings): DataSourceOptions {
  return {
    type: 'postgres',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: db.name,
    ssl: db.ssl ? { rejectUnauthorized: !db.sslAllowSelfSigned } : false,
    logging: db.logging,
    entities: ENTITY_SCHEMAS,
    migrations: [join(import.meta.dirname, 'migrations', '*.js')],
    migrationsTableName: 'migrations',
    // The schema is owned by migrations only.
    synchronize: false,
  };
}
