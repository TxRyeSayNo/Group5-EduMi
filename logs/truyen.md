# AI Engineering Log – Truyen (Group 5 – EduMi)

> Individual. File: `logs/truyen.md` in the team repo. At least **one entry per week** from Session 3.
> The goal is to show that you **directed, checked and understood** the agent's work. Short and honest beats long and polished.

## Entries

### 2026-12-02 – US-03 Student Enrollment with Class Code
- **Goal:** Implement US-03 so a student can enter their name and a 6-character class code to create a real `Enrollment` record in SQLite (`status: "pending"`), and show `"Class code does not exist"` for invalid codes.
- **Key prompt(s):**
  - Plan mode: `"Implement US-03 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan: files to change, new files, data model changes, how you will verify each acceptance criterion. Number the steps."`
  - Build: `"Implement only step N of the plan in docs/notes/us-03.md. Stop after step N and tell me how to verify it."`
- **What the agent did:** Added `Enrollment` Prisma model + migration `add_enrollment`, Zod schema (`enrollment.schema.ts`), Express endpoints (`POST /api/classes/join`, `GET /api/classes/:id/enrollments`, `PATCH /api/classes/:id/enrollments/:enrollmentId`), and `JoinClassroomBar.tsx` on branch `feat/us-03-student-enrollment` (plan saved in `docs/notes/us-03.md`).
- **What I checked:**
  - Reviewed the plan before leaving plan mode; verified every diff step-by-step with `git status` and `git diff`.
  - Built both workspaces with `npm run build` (`tsc` + `vite build`, 0 errors).
  - Verified live HTTP responses: valid 6-char code returned 201 with `status: "pending"` (AC1); non-existent code `ZZZZ99` returned 404 `"Class code does not exist"` (AC2); duplicate enrollment returned 409; short code `"AB"` returned 400.
- **What was wrong / what I changed:**
  - Separated enrollment routes into a new `server/src/routes/enrollment.routes.ts` instead of modifying `class.routes.ts` so our pair would not conflict with US-04.
  - Caught that `client/tsconfig.tsbuildinfo` was modified during builds and excluded it from feature commits.
  - Rejected adding login/authentication to the enrollment flow because authentication is explicitly Out of Scope in `docs/PRD.md`.
- **What I learned:** Committing one small step at a time and keeping changes scoped to dedicated files prevents painful merge conflicts and makes diff review fast and reliable.

### 2026-12-02 – Lab 04: Testing Setup, CI, Weak-Test Hunt & US-02 Test-First (TDD)
- **Goal:** Set up Vitest + Supertest + Testing Library + Playwright + GitHub Actions CI, build >= 10 meaningful tests + 1 E2E, hunt & fix a weak test, and implement US-02 (View Classroom details & roster) strictly test-first.
- **Key prompt(s):**
  - Setup: `"Set up testing for this repo following CLAUDE.md: server Vitest + Supertest with separate test.db, client Testing Library + jsdom, root Playwright E2E, and GitHub Actions CI."`
  - TDD: `"Implement US-02 so that the tests in server/tests/classroom-detail.test.ts pass. You must NOT modify the test files."`
- **What the agent did:** Split `server/src/app.ts` and `server/src/db.ts`, configured `server/.env.test` (`file:./test.db`) and `.github/workflows/ci.yml`, added 20 unit/API tests + 1 Playwright E2E test, and implemented `GET /api/classes/:id` roster + `ClassroomDetailModal.tsx` after the failing RED test commit.
- **What I checked:**
  - Verified commit history has `test: US-02 acceptance tests (failing)` strictly BEFORE `feat: US-02 classroom details and roster (tests green)`.
  - Verified `git diff` on `server/tests/classroom-detail.test.ts` was empty after implementation and no test values were hard-coded.
  - Verified `npm test` (20 passed), `npm run build` (0 errors), and `npm run test:e2e` (1 passed) without touching `dev.db`.
- **What was wrong / what I changed (Weak-Test Hunt):**
  - **Weak test found:** `US-01 AC1: creates a classroom` in `server/tests/classes.test.ts` initially only asserted `expect(res.body).toBeTruthy()`.
  - **Why it was weak:** An empty object `{}` or a response missing `code`/`id` (or even skipping the DB insert) would still pass.
  - **Fix (commit `6fca464`):** Replaced with `toMatchObject({ id: expect.any(Number), name, subject, grade, code: expect.stringMatching(/^[A-Z0-9]{6}$/) })` plus `expect(await prisma.classroom.count()).toBe(1)`.
- **What I learned:** Writing failing tests first and verifying DB side effects guarantees the code actually implements the PRD rather than passing superficial assertions.

### 2026-12-09 – Lab 05: Custom Automations (.claude/, .mcp.json) & Feature 4 (US-06)
- **Goal:** Turn our most repeated workflows into reusable project-scoped automations (`/test-and-fix` command, `/new-endpoint` skill, `code-reviewer` read-only subagent, Playwright MCP in `.mcp.json`), document them with Safety notes in `docs/automations.md`, and build Feature 4 (**US-06 – Class Assignment Reminders**) using them.
- **Key prompt(s):**
  - Automations: `claude mcp add --scope project playwright -- npx @playwright/mcp@latest`, `/test-and-fix server/tests/assignments.test.ts`, `@agent-code-reviewer review my branch before I open the PR`.
- **What the agent did:** Created `.claude/commands/test-and-fix.md`, `.claude/skills/new-endpoint/SKILL.md` (+ templates), `.claude/agents/code-reviewer.md`, `.mcp.json`, and `docs/automations.md` on `chore/lab5-automations`; implemented US-06 (`Assignment` Prisma model, Zod schema, Express routes with 24h `isDueSoon` reminder flag, and UI in `ClassroomDetailModal.tsx`) on `feat/us-06-assignment-reminders`.
- **What I checked:**
  - Confirmed TDD commit order (`5335f03` failing tests strictly before implementation) and verified `server/tests/assignments.test.ts` was untouched.
  - Ran `npm test` (25 passed: 23 server + 2 client), `npm run build` (0 errors), and `npm run test:e2e` (1 passed).
  - Checked `.mcp.json` and `.claude/` contain zero API keys or hardcoded machine paths.
- **What was wrong / what I changed:**
  - Caught a weak `toBeDefined()` assertion in `.claude/skills/new-endpoint/templates/route.test.example.ts` and replaced it with `toMatch(/empty|required/i)` + DB count check before committing.
  - Hardened `server/tests/globalSetup.ts` with `npx --no-install` and `npm_config_update_notifier=false` so `prisma migrate deploy` never stalls on Windows.
- **What I learned:** Scoping each automation with least-privilege tools (`allowed-tools`, `disallowedTools`, `disable-model-invocation`) saves real time while keeping safety boundaries explicit and auditable.

### 2026-12-09 – Lab 06: Rapid UI Integration, Design Tokens, A11y & MVP Checkpoint (M2)
- **Goal:** Explore 2 distinct UI layouts for the Classrooms screen, integrate the winning card-grid + filter-bar hybrid into our Vite React app with real API calls (zero `server/` edits), define `client/src/styles/tokens.css`, fix top 5 accessibility & 375 px responsive issues, and keep E2E green for the MVP demo.
- **What the agent did:** Rendered Option A (compact list) vs. Option B (card grid) into `docs/ui/option-a.png` & `option-b.png`, created `client/src/styles/tokens.css` + `UI rules` in `CLAUDE.md`, wired `ClassroomCardGrid.tsx` to `client/src/api/classes.ts`, removed mock data, fixed top 5 a11y/375 px issues, and added a 375 px Playwright E2E test.
- **What I checked:**
  - Verified `git diff --stat feat/us-06-assignment-reminders -- server/` is empty (zero backend changes).
  - Verified zero hardcoded hex colors remain outside `client/src/styles/tokens.css`.
  - Ran `npm test` (25 passed), `npm run build` (0 errors), and `npm run test:e2e` (2 passed: desktop CRUD flow + 375 px mobile zero-overflow check).
- **What was wrong / what I changed:**
  - Caught an E2E strict-mode collision when adding `aria-label="Lọc theo môn học"` to the filter button group — it caused `getByLabel(/Môn học/i)` to match both `<select id="subject">` and the group `<div>`. Renamed the group label to `"Subject filters"` so the Lab 4 E2E locator stayed intact.
- **Exit ticket reflection (App generator vs. Coding agent):**
  - *Better:* Rapidly visualizes 2 contrasting visual layouts with realistic spacing and colour hierarchy in minutes.
  - *Worse:* Knows nothing about our real API/Prisma schema or tests (outputs mock data, skips loading/error/empty states, and frequently omits visible `<label>` accessibility attributes).
- **What I learned:** A mini design token file (`tokens.css`) combined with an automated E2E suite lets us iterate quickly on UI without breaking backend contracts or accessibility.

### 2026-12-09 – Lab 07: Security Audit, 3 Root-Cause Fixes & Semgrep CI
- **Goal:** Run SAST/dependency/AI security reviews on EduMi, triage all findings honestly (including false positives and 5 manual checks), fix 3 real vulnerabilities at their root cause with TDD regression tests, and add Semgrep + `npm audit` to CI and Security rules to `CLAUDE.md`.
- **What the agent did:** Added 8 failing security regression tests (`server/tests/security.test.ts`), then fixed F1 (server-side `ownerId` ownership checks returning 403), F2 (Zod `.strict()` anti-mass-assignment + query length validation), and F3 (global error handler hiding stack traces, restricted CORS, `nosniff`/`DENY` headers, 100kb limit); updated `.github/workflows/ci.yml`, `.semgrepignore`, `CLAUDE.md`, and `docs/security-report.md`.
- **What I checked:**
  - Confirmed 7/8 tests in `security.test.ts` FAILED before our fixes (`d97c1d4`) and 33/33 unit+API tests + 2/2 E2E tests PASSED after (`203654d`, `43393b0`, `910a537`).
  - Verified zero `nosemgrep`, `eslint-disable`, `@ts-ignore`, or `.skip` were added, and verified zero `.env` or hardcoded secrets exist in git history.
- **What was wrong / what I changed:**
  - Verified AI review's "SQL injection in search" warning was a false positive (Prisma uses parameterized queries) by adding an explicit test sending `' OR 1=1 --`.
  - Documented `npm audit` findings honestly (`deepmerge-ts`/`effect` dev-only via Prisma CLI; `zod@4` breaking upgrade scheduled for Session 8 with immediate 100kb/max-length mitigations).
- **What I learned:** Automated CRUD from AI agents almost always omits server-side ownership checks and strict error handlers — writing red security tests first proves both the exploit and the fix.

### 2026-12-09 – Lab 08: Human vs. AI Code Review Comparison & 5-Step Bug Hunt
- **Goal:** Prepare a ~150-line Feature 5 PR (`US-07` Export Roster CSV) for cross-team review, run an empirical Human vs. AI review comparison (`docs/review-comparison.md`), derive data-backed heuristics, and debug 5 real bugs systematically (`docs/bug-hunt.md`).
- **What the agent did:** Implemented `GET /api/classes/:id/enrollments/export` + `escapeCsvCell` on `feat/us-07-export-roster-csv` (151 lines), reproduced 5 real bugs as failing tests (`396ac35`), fixed all 5 at the root cause (42/42 tests green), and documented review metrics & bug-hunt notes.
- **What I checked:**
  - Confirmed 5/5 bug-hunt tests FAILED before fixing and 42/42 unit+API + 2/2 E2E tests PASSED after without touching `bug-hunt-regression.test.ts`.
  - Audited every AI review finding for false positives (3/7 were false positives: 2 `[performance]` + 1 `[security]` on server-generated code).
- **What was wrong / what I changed:**
  - Caught 2 cases where the agent's first debugging hypothesis was wrong (Bug 2: blamed missing `.trim()` instead of SQLite case-sensitive collation; Bug 3: blamed Prisma default instead of Zod `.default()` ignoring trimmed `""`).
  - Caught a subtle Zod `.partial().transform()` trap on Bug 3 so partial `PUT` updates never overwrite `teacherName` when omitted.
- **Exit Ticket (Personal rule for trusting AI review):**
  > *"I trust AI review to flag security regex/validation edge cases (like leading-space CSV injection), but I never accept its `[performance]` suggestions without real measurements and I always verify `[correctness]` manually against the PRD."*
- **What I learned:** Combining a fast AI first pass with human business-logic review and strict Red $\rightarrow$ Green debugging catches far more real defects than either side alone.

---

## Final reflection (Session 10, ~1 page)
*(To be completed in Session 10)*
