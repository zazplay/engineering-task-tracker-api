/**
 * Introduction shown at the top of Swagger UI. Written for frontend
 * developers: everything needed to call the API without asking backend.
 */
export const API_DESCRIPTION = `
REST API of a small task tracker for engineering projects: projects, their
members, tasks, file attachments (metadata only) and comments.

## Connecting

| | |
|---|---|
| Base URL | The host serving this page (locally \`http://localhost:3000\`). Paths below are complete: every API path already starts with \`/api\` |
| OpenAPI document | [\`/docs/json\`](/docs/json) (JSON), [\`/docs/yaml\`](/docs/yaml) (YAML): use it to generate a typed client |
| Content type | \`application/json\` for requests and responses |

## Authentication

Get a token from \`POST /api/auth/login\` (email + password). Every other
endpoint, except health checks and these docs, requires that **JWT access
token**:

\`\`\`
Authorization: Bearer <access token>
\`\`\`

Press **Authorize** at the top right, paste the token (without the \`Bearer\`
prefix), and Swagger UI will send it with every request. A missing or invalid
token answers \`401 Unauthorized\`; a valid token without access to the
resource answers \`403 Forbidden\`.

## Data formats

- **Identifiers** are UUID strings, e.g. \`3f2c1a9e-8b7d-4c6e-9f0a-1b2c3d4e5f60\`.
- **Date-times** are ISO 8601 strings in UTC, e.g. \`2026-12-07T09:30:00.000Z\`.
- **Optional fields** that have no value are returned as \`null\`, never omitted.
`;
