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

---

## Final reflection (Session 10, ~1 page)
*(To be completed in Session 10)*
