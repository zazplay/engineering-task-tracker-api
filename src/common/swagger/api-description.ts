export const API_DESCRIPTION = `
Task tracker for engineering projects: projects and their members, tasks,
file attachments (metadata only) and comments.

**Auth.** Get a token from \`POST /api/auth/login\` and send it as
\`Authorization: Bearer <token>\` (or press **Authorize**). Health checks and
these docs are public. Tokens aren't verified yet: any non-empty token passes,
a missing one gets \`401\`.

**Formats.** IDs are UUIDs, dates are ISO 8601 in UTC, empty optional fields
are \`null\`. Lists are paged with \`page\` and \`pageSize\` and return
\`{ items, total, page, pageSize }\`.

**Errors** always look like \`{ statusCode, code, message, details? }\`;
branch on \`code\`. Request validation (\`400\`) runs before permission checks
(\`403\`). Business logic is not implemented yet, so the endpoints
answer \`501 NOT_IMPLEMENTED\` after validating the request.

OpenAPI document: [JSON](/docs/json) · [YAML](/docs/yaml)
`;
