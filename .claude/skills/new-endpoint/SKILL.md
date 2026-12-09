---
name: new-endpoint
description: Scaffold a new REST resource (Express router + Zod schema + Supertest tests) following EduMi's conventions. Use when the user asks to add a new API resource or CRUD endpoint.
argument-hint: <resource-name-plural>
disable-model-invocation: true
---
Create a REST CRUD resource for "$ARGUMENTS" in this repository.

1. Read `CLAUDE.md`, `docs/PRD.md`, and the template files in `.claude/skills/new-endpoint/templates/`.
2. Show a short plan first: Prisma model fields, routes, and files to create. Wait for the user's "OK" before writing any files.
3. Mirror the templates exactly (TypeScript strict mode, no `any`, HTTP 400 `{ "error": "..." }` for Zod validation errors, HTTP 404 `{ "error": "<Resource> not found" }`):
   - `server/src/schemas/<resource>.schema.ts`
   - `server/src/routes/<resource>.routes.ts` and mount it in `server/src/app.ts`
   - `server/tests/<resource>.test.ts` covering 201 create (with DB count), 400 validation error, 404 not found, and 204 delete
4. Run `npm test -w server` and report the result.

Do NOT modify `client/` unless explicitly asked. Do NOT add new npm dependencies without approval.
