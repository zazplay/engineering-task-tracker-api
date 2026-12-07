import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { API_DESCRIPTION } from './api-description.js';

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
        description:
          'JWT access token, sent as `Authorization: Bearer <token>`.',
      },
      BEARER_AUTH,
    )
    .addTag('Auth', 'Sign in and the current user.')
    .addTag('Users', 'Find users, e.g. to add them to a project.')
    .addTag('Projects', 'Projects the current user is a member of.')
    .addTag('Project members', 'Who works on a project and with which role.')
    .addTag('Tasks', 'Tasks of a project: status, assignee, deadline.')
    .addTag('Comments', 'Discussion on a task.')
    .addTag('Attachments', 'Files attached to a task (storage is mocked).')
    .addTag('Health', 'Liveness and readiness probes. No authentication.')
    .addTag('Docs', 'This OpenAPI document. No authentication.')
    .build();

  const documentFactory = () => {
    const document = SwaggerModule.createDocument(app, config, {
      operationIdFactory: (controllerKey, methodKey) => {
        const resource = controllerKey.replace(/Controller$/, '');
        return `${resource.charAt(0).toLowerCase()}${resource.slice(1)}_${methodKey}`;
      },
    });
    // Served outside Nest's router, so it isn't picked up automatically.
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
