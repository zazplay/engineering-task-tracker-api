// Writes the OpenAPI document to docs/openapi.json without a database:
// preview mode builds the module graph but instantiates no providers.
import { writeFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { applyGlobalPrefix } from './common/http/global-prefix.js';
import { buildOpenApiDocument } from './common/swagger/swagger.setup.js';

process.env.DATABASE_USER ??= 'unused';
process.env.DATABASE_NAME ??= 'unused';

const app = await NestFactory.create(AppModule, {
  preview: true,
  logger: false,
});
applyGlobalPrefix(app);
const document = buildOpenApiDocument(app);
writeFileSync('docs/openapi.json', `${JSON.stringify(document, null, 2)}\n`);
await app.close();
