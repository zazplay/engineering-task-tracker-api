import type { DataSourceOptions } from 'typeorm';
import type { Env } from '../config/env.schema.js';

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

export function databaseSettingsFromEnv(env: Env): DatabaseSettings {
  return {
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    name: env.DATABASE_NAME,
    ssl: env.DATABASE_SSL,
    sslAllowSelfSigned: env.DATABASE_SSL_ALLOW_SELF_SIGNED,
    logging: env.DATABASE_LOGGING,
  };
}

// Connection options shared by the app, the migrations CLI and the tests.
export function buildTypeOrmOptions(db: DatabaseSettings) {
  return {
    type: 'postgres',
    host: db.host,
    port: db.port,
    username: db.user,
    password: db.password,
    database: db.name,
    ssl: db.ssl ? { rejectUnauthorized: !db.sslAllowSelfSigned } : false,
    logging: db.logging,
    migrationsTableName: 'migrations',
    synchronize: false,
    // gen_random_uuid() is built into PostgreSQL 13+, no extension needed.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
  } satisfies DataSourceOptions;
}
