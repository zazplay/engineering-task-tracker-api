import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';
import { API_DESCRIPTION } from './api-description.js';

export const BEARER_AUTH = 'access-token';

export const DOCS_PATH = 'docs';

// Path ids: what they are and a seed value to try.
const PATH_IDS: Record<string, [string, string]> = {
  userId: ['User id', '11111111-1111-4111-8111-000000000002'],
  projectId: ['Project id', '22222222-2222-4222-8222-000000000001'],
  memberId: ['User id of the member', '11111111-1111-4111-8111-000000000003'],
  taskId: ['Task id', '33333333-3333-4333-8333-000000000001'],
  commentId: ['Comment id', '44444444-4444-4444-8444-000000000001'],
  attachmentId: ['Attachment id', '55555555-5555-4555-8555-000000000001'],
};

const SUCCESS: Record<string, string> = {
  '200': 'Success',
  '201': 'Created',
  '204': 'Done, no content',
};

function operations(document: OpenAPIObject) {
  return Object.values(document.paths).flatMap((path) =>
    (['get', 'post', 'put', 'patch', 'delete'] as const)
      .map((method) => path[method])
      .filter((operation) => operation !== undefined),
  );
}

function describePathIds(document: OpenAPIObject): void {
  for (const operation of operations(document)) {
    for (const parameter of operation.parameters ?? []) {
      if (!('in' in parameter) || parameter.in !== 'path') continue;
      const known = PATH_IDS[parameter.name];
      if (!known) continue;
      parameter.description = known[0];
      parameter.example = known[1];
      parameter.schema = { type: 'string', format: 'uuid' };
    }
  }
}

function describeSuccessResponses(document: OpenAPIObject): void {
  for (const operation of operations(document)) {
    for (const [status, response] of Object.entries(operation.responses)) {
      if (response && 'description' in response && !response.description) {
        response.description = SUCCESS[status] ?? 'Success';
      }
    }
  }
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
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
          'Paste the access token only, without the `Bearer` prefix.',
      },
      BEARER_AUTH,
    )
    .addTag('Auth', 'Sign in and the current user.')
    .addTag('Users', 'User profiles.')
    .addTag('Projects', 'Projects the current user is a member of.')
    .addTag('Project members', 'Who works on a project and with which role.')
    .addTag('Tasks', 'Tasks of a project: status, assignee, deadline.')
    .addTag('Comments', 'Discussion on a task.')
    .addTag('Attachments', 'Files attached to a task (storage is mocked).')
    .addTag('Health', 'Liveness and readiness probes. No authentication.')
    .addTag('Docs', 'This OpenAPI document. No authentication.')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    operationIdFactory: (controllerKey, methodKey) => {
      const resource = controllerKey.replace(/Controller$/, '');
      return `${resource.charAt(0).toLowerCase()}${resource.slice(1)}_${methodKey}`;
    },
  });
  describePathIds(document);
  describeSuccessResponses(document);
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
}

export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup(DOCS_PATH, app, () => buildOpenApiDocument(app), {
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
