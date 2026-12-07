import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_DESCRIPTION } from './api-description.js';

/** Name of the security scheme; reference it with `@ApiBearerAuth(BEARER_AUTH)`. */
export const BEARER_AUTH = 'access-token';

export const DOCS_PATH = 'docs';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Engineering Task Tracker API')
    .setDescription(API_DESCRIPTION)
    .setVersion('1.0.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT access token, sent as `Authorization: Bearer <token>`.',
      },
      BEARER_AUTH,
    )
    .addTag('Health', 'Liveness and readiness probes. No authentication.')
    .addTag('Docs', 'This OpenAPI document. No authentication.')
    .build();

  const documentFactory = () => {
    const document = SwaggerModule.createDocument(app, config, {
      // `projectMembers_list`-style ids give readable names in generated clients.
      operationIdFactory: (controllerKey, methodKey) => {
        const resource = controllerKey.replace(/Controller$/, '');
        return `${resource.charAt(0).toLowerCase()}${resource.slice(1)}_${methodKey}`;
      },
    });
    // The document is served outside Nest's router, so list its own route.
    document.paths[`/${DOCS_PATH}/json`] = {
      get: {
        tags: ['Docs'],
        summary: 'This OpenAPI document (JSON)',
        operationId: 'docs_json',
        responses: { '200': { description: 'OpenAPI 3 document.' } },
      },
    };
    return document;
  };

  SwaggerModule.setup(DOCS_PATH, app, documentFactory, {
    jsonDocumentUrl: `${DOCS_PATH}/json`,
    yamlDocumentUrl: `${DOCS_PATH}/yaml`,
    customSiteTitle: 'Engineering Task Tracker API',
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      docExpansion: 'list',
      filter: true,
      tryItOutEnabled: true,
    },
  });
}
