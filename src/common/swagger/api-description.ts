export const API_DESCRIPTION = `
Task tracker for engineering projects: projects and their members, tasks,
file attachments (metadata only) and comments.

**Auth.** Get a token from \`POST /api/auth/login\` and send it as
\`Authorization: Bearer <token>\` (or press **Authorize**). Health checks and
these docs are public.

**Formats.** IDs are UUIDs, dates are ISO 8601 in UTC, empty optional fields
are \`null\`.

OpenAPI document: [JSON](/docs/json) · [YAML](/docs/yaml)
`;
