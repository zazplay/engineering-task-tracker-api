import { DataSource } from 'typeorm';
import { validateEnv } from '../config/env.schema.js';
import { buildTypeOrmOptions } from './typeorm-options.js';

// For the TypeORM CLI only (see `npm run typeorm`).
const env = validateEnv(process.env);

export default new DataSource(
  buildTypeOrmOptions({
    host: env.DATABASE_HOST,
    port: env.DATABASE_PORT,
    user: env.DATABASE_USER,
    password: env.DATABASE_PASSWORD,
    name: env.DATABASE_NAME,
    ssl: env.DATABASE_SSL,
    sslAllowSelfSigned: env.DATABASE_SSL_ALLOW_SELF_SIGNED,
    logging: env.DATABASE_LOGGING,
  }),
);
