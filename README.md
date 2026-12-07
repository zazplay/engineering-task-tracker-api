# Engineering Task Tracker API

Backend of a small task tracker for engineering projects: projects, members,
tasks, file attachments (metadata) and comments.

**Stack:** Node.js 26 LTS, TypeScript 6, NestJS 12, PostgreSQL 17, TypeORM, Swagger / OpenAPI.

> Work in progress: the full README (Docker setup, architecture notes) comes with the final version.

## Run locally

```bash
cp .env.example .env   # adjust DATABASE_* to your local PostgreSQL
npm install
npm run start:dev
```

- API: http://localhost:3000/api
- Swagger UI: http://localhost:3000/docs
