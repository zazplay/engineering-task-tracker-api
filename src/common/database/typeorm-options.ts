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
    synchronize: false,
    // gen_random_uuid() is built into PostgreSQL 13+, no extension needed.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
  };
}
