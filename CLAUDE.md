# CLAUDE.md

## Project
EduMi (Virtual Classroom): AI-powered educational platform connecting Teachers and Students for classroom and material management.
Spec: docs/PRD.md (User stories US-01..US-05).

## Stack
- client/: React + Vite + TypeScript
- server/: Node.js + Express + TypeScript
- DB: Prisma ORM + SQLite (file: server/prisma/dev.db). PostgreSQL later in production.
- Validation: zod (server side, in server/src/schemas/)
- Monorepo: npm workspaces ("client", "server")

## Commands (run from repo root)
- Install:       npm install
- Dev (both):    npm run dev        # client http://localhost:5173, server http://localhost:3000
- Dev server:    npm run dev -w server
- Dev client:    npm run dev -w client
- DB migrate:    cd server && npx prisma migrate dev --name init
- DB studio:     cd server && npx prisma studio
- Lint:          npm run lint
- Test:          npm test           # (not set up yet - Session 4)

## Folder structure
client/src/pages/        one file per page (ClassroomsPage.tsx)
client/src/api/          fetch helpers that call /api/classes/*
client/src/types.ts      shared frontend interfaces
server/src/routes/       one router per entity (class.routes.ts)
server/src/schemas/      zod schemas (class.schema.ts)
server/prisma/schema.prisma
docs/                    PRD.md, problem-statement.md

## Conventions
- REST endpoints under /api/classes (plural, lowercase, e.g. /api/classes/:id).
- Validation errors: HTTP 400 with { "error": "<message>" }. Not found: 404 with { "error": "Classroom not found" }.
- TypeScript strict mode enabled. No 'any' types.
- Vite proxies /api to http://localhost:3000; never hardcode backend URL in client.

## Workflow rules
- Always show a plan and the list of files before writing code. Wait for approval.
- Never commit to main. Work on a feature branch and open a PR.
- Never read, create or edit .env. Use .env.example for new variables.
- Do not add npm dependencies without asking first and explaining why.
- Only implement what is asked. List suggestions separately.
