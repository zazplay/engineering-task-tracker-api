# Engineering Task Tracker API

[![CI](https://github.com/zazplay/engineering-task-tracker-api/actions/workflows/ci.yml/badge.svg)](https://github.com/zazplay/engineering-task-tracker-api/actions/workflows/ci.yml)

Backend of a task tracker for engineering projects: users work in projects,
projects have tasks with a status, an assignee and a deadline, and tasks have
file attachments (metadata only) and comments.

As the assignment asks, the infrastructure layer is fully implemented, while
the Application and API layers are contracts: service interfaces, DTOs and
documented endpoints that validate the request and then answer
`501 Not Implemented`.

**Stack:** Node.js 26, TypeScript 6, NestJS 12, PostgreSQL 17, TypeORM 1.1,
Swagger / OpenAPI 3. The stack was agreed instead of C# / .NET; equivalents:
EF Core → TypeORM, appsettings → environment variables, ASP.NET DI → Nest DI.

## Run with Docker

```bash
docker compose up --build
```

On start the container applies the migrations and loads the seed data
(restarting it doesn't duplicate anything).

| What | Where |
| --- | --- |
| Swagger UI | <http://localhost:3000/docs> |
| OpenAPI | <http://localhost:3000/docs/json> · `/docs/yaml` |
| API | <http://localhost:3000/api> |
| Health / readiness | <http://localhost:3000/health> · <http://localhost:3000/ready> |
| PostgreSQL | `localhost:5433`, user and password `tracker`, database `task_tracker` |

## Run without Docker

Requires Node.js 26+ and PostgreSQL 15+ (the schema uses
`ON DELETE SET NULL (column)`).

```bash
cp .env.example .env        # set your DATABASE_*
npm install
npm run migration:run
npm run seed
npm run start:dev
```

## Seed data

All users share the password `Password123!`

| User | Email | Projects |
| --- | --- | --- |
| Olena Kovalenko | olena.kovalenko@example.com | owner of “Dnipro pedestrian bridge” and of the archived “Warehouse roof reinforcement” |
| Andrii Melnyk | andrii.melnyk@example.com | owner of “Metro tunnel ventilation”, member of the bridge |
| Iryna Shevchenko | iryna.shevchenko@example.com | member of both active projects, has overdue tasks |
| Taras Bondar | taras.bondar@example.com | viewer of the bridge (read-only) |

Ids are fixed (`11111111-…` users, `22222222-…` projects, `33333333-…` tasks)
and are used as examples in Swagger.

## API documentation

Swagger UI documents 28 API endpoints (plus health checks): a short
description, request and response models with examples, and every success and
error status. The top of the page explains how to connect: getting a token,
data formats, paging and the error format.

The same document is committed as [`docs/openapi.json`](docs/openapi.json), so
the contract can be read or used to generate a client without running the API.
`npm run openapi:export` regenerates it (no database needed), and CI fails if
it falls behind the code.

- **Authentication** is JWT Bearer (`POST /api/auth/login`). As the assignment
  allows, it is part of the contract only: a guard requires an
  `Authorization: Bearer …` header but doesn't verify the token.
- **Errors** always look like `{ statusCode, code, message, details? }`; clients
  branch on the stable `code` (`PROJECT_NOT_FOUND`, `ASSIGNEE_NOT_MEMBER`, …).
- **Lists** return `{ items, total, page, pageSize }`.

| Overview and connecting | Endpoints grouped by resource |
| --- | --- |
| ![Swagger: overview](docs/screenshots/swagger-overview.jpg) | ![Swagger: endpoints](docs/screenshots/swagger-endpoints.jpg) |
| **Task list filters** | **Error codes with examples** |
| ![Swagger: task filters](docs/screenshots/swagger-task-filters.jpg) | ![Swagger: errors](docs/screenshots/swagger-errors.jpg) |

## Architecture

The code is split into feature modules; inside a module, folders map to Clean
Architecture layers:

```text
src/
├── modules/<feature>/          users, auth, projects, tasks, comments, attachments
│   ├── entities/, enums/       Domain: plain classes, no Nest or TypeORM
│   ├── interfaces/             Application: service and repository interfaces + DI tokens
│   ├── dto/                    Application: request and response DTOs
│   ├── services/               service implementations (currently stubs, 501)
│   ├── repositories/           Infrastructure: table mapping and TypeORM repositories
│   ├── <feature>.controller.ts API: HTTP only, calls the service interface
│   └── <feature>.module.ts     DI: binds interfaces to implementations
├── common/                     config, database connection, error format, Swagger, health
└── database/                   schema list, migrations, seed (composition root for the CLI)
```

Dependencies point inwards: controllers and repositories depend on Application
interfaces, which depend on the Domain; domain classes import nothing. The lint
step enforces this with import rules in [`.oxlintrc.json`](.oxlintrc.json):
entities and enums import no framework code, services and their interfaces
never import TypeORM, repositories or HTTP DTOs, and controllers never reach
repositories.

### Key decisions

- **A domain without ORM decorators.** Tables are described with
  `EntitySchema` in `repositories/`, so domain classes don't know about
  TypeORM, and no separate ORM entities or mappers are needed.
- **Repositories behind interfaces.** A controller gets `ITasksService` by a
  token, the service gets `ITasksRepository`; the module binds the
  implementation (`{ provide: TASKS_REPOSITORY, useClass: TypeOrmTasksRepository }`).
  Replacing a service stub with a real implementation is one line in the module.
- **Database errors become domain errors.** Repositories translate constraint
  violations (e.g. `fk_tasks_assignee_membership`) into `BusinessRuleError` /
  `ConflictError` / `NotFoundError`; a global filter maps them to
  422 / 409 / 404. Repositories know nothing about HTTP.
- **DTOs carry validation and Swagger metadata** (class-validator,
  `@nestjs/swagger`). A deliberate trade-off: separate Application and API DTOs
  would duplicate every model with no practical benefit at this size.
- **Configuration** is validated by a schema (zod) at startup: the app doesn't
  start with invalid environment variables.

## Database

![Database schema](docs/database.png)

Vector version: [`docs/database.svg`](docs/database.svg); diagram source:
[`docs/database.mmd`](docs/database.mmd).

The database itself enforces integrity, not just the code:

- the project owner is always a project member (deferred composite FK
  `projects(id, owner_id) → project_members`);
- only a project member can be a task assignee (composite FK
  `tasks(project_id, assignee_id) → project_members`); removing a member
  unassigns their tasks and keeps the tasks;
- email is unique regardless of case (`UNIQUE` + `CHECK email = lower(email)`);
- `CHECK` constraints for non-blank names and texts, the MIME type format and
  the file size;
- `ON DELETE`: composition cascades (project → tasks → comments and files),
  authorship is protected with `RESTRICT`, so users are deactivated
  (`deactivated_at`) rather than deleted;
- an index on every foreign key and for the main queries: the project board by
  status, “my tasks”, overdue tasks (partial index), the comment feed.

The migration is generated from the `EntitySchema` mappings, with one hand
edit marked by a comment: `ON DELETE SET NULL ("assignee_id")`, PostgreSQL 15+
syntax that TypeORM doesn't generate.

## Tests and checks

```bash
npm run test:integration   # repositories on a real PostgreSQL (database task_tracker_test)
npm run lint
npm run build
```

The integration tests wipe the `task_tracker_test` database (create it first),
apply the migrations, check that they match the entity schemas, and check
constraints, error translation, task filters and cascades.

Full test results and checks: [`docs/testing.md`](docs/testing.md).
CI (GitHub Actions) runs lint (including the layer rules), type check, build,
an OpenAPI drift check, the integration tests and `docker compose up` with API
checks on pushes to `main` and on pull requests.

| Script | What it does |
| --- | --- |
| `npm run migration:generate -- src/database/migrations/<Name>` | generate a migration from schema changes |
| `npm run migration:run` / `migration:revert` | apply / revert migrations |
| `npm run seed` | load the seed data (refuses to run with `NODE_ENV=production`) |
| `npm run openapi:export` | write the OpenAPI document to `docs/openapi.json` |

## Environment variables

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `development`, `test` or `production` |
| `PORT` | `3000` | |
| `DATABASE_HOST`, `DATABASE_PORT` | `localhost`, `5432` | |
| `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME` | — | required (except the password) |
| `DATABASE_SSL` | `false` | TLS with certificate verification |
| `DATABASE_SSL_ALLOW_SELF_SIGNED` | `false` | accept a self-signed certificate |
| `DATABASE_LOGGING` | `false` | log SQL queries |
| `CORS_ORIGINS` | empty | comma-separated origins; empty disables CORS |
| `SWAGGER_ENABLED` | `true`, except in production | |
| `SEED` | — | Docker image only: `true` loads the seed data on start |

## Limitations and assumptions

- Business logic is not implemented (as the assignment allows): services are
  stubs and endpoints answer `501` after validation. Access rules (who may do
  what) are described in the contract and in Swagger.
- Physical file storage is mocked (`IFileStorage`); only metadata is stored. In
  production, files should be served through signed, short-lived links with
  `Content-Disposition: attachment`.
- Sign-in is limited to 5 attempts per minute per IP and email pair (429).
- Request validation (`400`) runs before permission checks (`403`).
