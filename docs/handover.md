# Role Rotation & Handover Notes (Session 6 $\rightarrow$ Session 10)

## Handover Summary by Role

### 1. Product / Spec Owner $\rightarrow$ Incoming Product Owner
- **Spec source of truth:** `docs/PRD.md` (US-01..US-06 implemented; Authentication & Role-based access are next for Session 7).
- **Open items:** Convert all Session 6 MVP checkpoint feedback into GitHub issues labelled `mvp-feedback` (with `must-fix` / `nice-to-have`).

### 2. Tech Lead $\rightarrow$ Incoming Tech Lead
- **Key commands:** `npm run dev` (client `:5173` + server `:3000`), `npm test` (25 Vitest tests using `server/.env.test` -> `test.db`), `npm run test:e2e` (2 Playwright specs), `cd server && npx prisma migrate dev --name <change>`.
- **Architecture:** Express app exported from `server/src/app.ts`; shared Prisma client in `server/src/db.ts`; design tokens in `client/src/styles/tokens.css`.

### 3. QA / Test Lead $\rightarrow$ Incoming QA Lead
- **Test suites:** 5 server test files (`23 tests`), 1 client test file (`2 tests`), 1 Playwright E2E file (`2 tests` covering desktop CRUD+search and 375 px mobile responsive/labels).
- **Rule:** Never let the agent edit files under `server/tests/`, `client/src/__tests__/`, or `e2e/` to force green builds. Use `/test-and-fix`.

### 4. Security & DevOps Lead $\rightarrow$ Incoming Security & DevOps Lead
- **CI Workflow:** `.github/workflows/ci.yml` runs `npm ci`, Prisma generate/deploy (`ci.db`), `lint`, `build`, `npm test`, and Playwright E2E on every PR and push to `main`.
- **Branch Protection:** Required status check `test` must stay enabled on `main`. Never commit `.env` or `*.db`.

### 5. Reviewer $\rightarrow$ Incoming Reviewer
- **Tools:** Run `@agent-code-reviewer review my branch before I open the PR` before human review; verify `tokens.css` compliance (zero hex codes in components) and $\ge 2$ line-specific review comments on every PR.
