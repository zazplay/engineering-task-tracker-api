import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { validateEnv } from '../common/config/env.schema.js';
import {
  buildTypeOrmOptions,
  databaseSettingsFromEnv,
} from '../common/database/typeorm-options.js';
import { ENTITY_SCHEMAS } from './entity-schemas.js';

// For the TypeORM CLI and the seed script (see `npm run typeorm`).
export default new DataSource({
  ...buildTypeOrmOptions(databaseSettingsFromEnv(validateEnv(process.env))),
  entities: ENTITY_SCHEMAS,
  migrations: [join(import.meta.dirname, 'migrations', '*.js')],
});
