# Test results

Date: 7 December 2026. Environment: macOS, Node.js 26.14, PostgreSQL 17.5.

| Check | Result |
| --- | --- |
| Repository integration tests | 13 / 13 passed |
| Lint (oxlint, type-aware) | 0 errors, 0 warnings |
| Type check (`tsc --noEmit`) | 0 errors |
| Migration up → down → up | succeeded; regenerating reports “No changes” (no schema drift) |
| Database constraints (manual SQL checks) | 15 / 15 invalid operations rejected by the intended constraint |
| Docker image steps (without Docker) | build, migrations, seed, start, health: succeeded |
| CI (GitHub Actions) | ✅ both jobs: checks and `docker compose up` |

## Integration tests

`npm run test:integration` runs the repositories against a real PostgreSQL:
the test wipes the existing `task_tracker_test` database, applies the migrations
and uses the same TypeORM repositories as the app.

| Test | What it checks |
| --- | --- |
| migrations › match the entity schemas | after the migrations TypeORM finds nothing to change (no schema drift) |
| users › stores email in lower case… | email is stored lower-cased, lookup ignores case |
| users › rejects a duplicate email | a duplicate email → `ConflictError EMAIL_TAKEN` |
| users › loads many users in one call | `findByIds`: one query, duplicates and unknown ids are skipped |
| users › deactivates once | deactivating twice returns `false` |
| projects › creates a project with the owner as manager | the project and the owner's membership are created in one transaction |
| projects › lists only the member's projects… | only the user's projects; archived ones are hidden without the flag |
| projects › rejects a duplicate member and removing the owner | `ALREADY_MEMBER`, `OWNER_CANNOT_LEAVE` |
| projects › transfers ownership only to a member | an unknown user or a non-member → `NEW_OWNER_NOT_MEMBER`; the new owner becomes a manager |
| tasks › requires the assignee to be a project member | an assignee outside the project → `BusinessRuleError` |
| tasks › unassigns the tasks of a removed member | removing a member clears only `assignee_id`; the task stays in the project |
| tasks › filters by status, assignee and overdue | task filters, including “overdue” excluding `done` / `cancelled` |
| comments and attachments › … | comment order, `bigint` precision (5 GB), cascade delete with the task |

## Database constraints

Checked manually in psql, inside a transaction rolled back afterwards.

**Rejected as expected:** upper-case email, duplicate email, email without
`@`, duplicate member, role `owner`, assignee outside the project, deleting the
owner's membership, transferring ownership to a non-member, a project without
the owner's membership, blank task title, blank comment, invalid MIME type,
negative file size, duplicate `storage_key`, deleting a user with authorship
(`RESTRICT`).

**Cascades:** removing a member clears `assignee_id` and keeps `project_id`;
deleting a project deletes its members, tasks, comments and files.

## API contract

Checked with requests to the running API (services are stubs, so everything up
to them is checked).

| Scenario | Response |
| --- | --- |
| Invalid body, unknown fields | `400 VALIDATION_FAILED` with `details` per field |
| Invalid UUID in the path | `400 VALIDATION_FAILED` |
| `pageSize=500`, `page=1e21` | `400` (limits 100 and 10,000) |
| `status: null`, `priority: null`, `role: null` | `400` (`NOT NULL` columns) |
| `dueDate: true`, `0`, `"2026-12-20"` | `400`, a full ISO 8601 date-time is required |
| `?overdue=yes` | `400`, boolean parameters are strict |
| PATCH with one field | the DTO holds only the field that was sent |
| Request without `Authorization` | `401 UNAUTHORIZED` |
| 6th sign-in attempt within a minute | `429 TOO_MANY_REQUESTS`, `Retry-After: 60` |
| Upload with no file / an empty file / two files | `400 FILE_REQUIRED` / `FILE_EMPTY` / `400` |
| File over 25 MB | `413` |
| Unknown route | `404` in the `ErrorResponseDto` format |
| Valid request | `501 NOT_IMPLEMENTED` after validation |

Swagger UI was checked in a browser: every endpoint, parameters with examples
from the seed, optional parameters not marked as required, error examples that
match the real responses.

## Reviews and manual testing

The project went through several independent reviews (assignment compliance,
architecture and code, documentation from a frontend developer's point of
view) and manual API testing as every seeded user. Findings and fixes:

| Finding | Fix |
| --- | --- |
| Transferring ownership to an unknown user returned 500 | `fk_projects_owner_id` mapped to 422, with a test |
| `page` had no upper bound and overflowed `OFFSET` (500) | `@Max(10 000)` |
| `null` passed validation for `NOT NULL` fields | `@ValidateIf` instead of `@IsOptional` |
| PATCH DTOs carried `undefined` for fields that weren't sent | `useDefineForClassFields: false` |
| The docs promised a 401 that never happened | a guard checks the Bearer header |
| The contract promised data the repositories couldn't provide | contract narrowed; `findByIds` added against N+1 |
| Ownership could be transferred to a viewer | the new owner becomes a manager automatically |
| A task could be assigned to a viewer | `ASSIGNEE_IS_VIEWER` (422) |
| No protection against password guessing | 5 attempts per minute per IP and email |
| Empty files were accepted; the attachment list had no paging | `FILE_EMPTY`; paged like every other list |
| `required` on optional query parameters, empty response descriptions | fixed in Swagger |

Kept on purpose (see the README, “Limitations and assumptions”): any status
transition is allowed (the assignment has no workflow), ownership can be
transferred in an archived project, and `400` comes before `403`.

## Docker

Without Docker installed locally, the image steps were reproduced by hand in a
clean directory: `npm ci` → `npm run build` → `npm prune --omit=dev` → the
entrypoint with the same variables as `docker-compose.yml` on an empty
database. Result: the migration was applied, the seed loaded, and `/health`,
`/ready` and `/docs` answered. A second start reported “No migrations are
pending” and the seed inserted nothing.

The full `docker compose up --build` check runs in CI (the `docker` job): the
stack becomes healthy, `/ready` answers `ok`, the OpenAPI document has 31
operations, the seed loaded 4 users, and validation answers `400`.

The first CI run caught a bug that can't be reproduced without Docker: the
health check called `localhost`, which resolves to IPv6 `::1` in Alpine, while
the API listens on IPv4. Changed to `127.0.0.1`; both jobs pass since.
