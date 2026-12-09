# Bug Hunt Notes – 5-Step Systematic Debugging (Lab 08 – Part B)

**Method enforced for every bug:** `1. Reproduce (RED test)` $\rightarrow$ `2. Isolate` $\rightarrow$ `3. Hypothesise (before fixing)` $\rightarrow$ `4. Minimal Root-Cause Fix` $\rightarrow$ `5. Regression Test (GREEN)`.

**Summary:**
- **Bugs found & fixed:** **5 / 5** (all reproduced in `server/tests/bug-hunt-regression.test.ts` commit `396ac35`, fixed without modifying tests, **42/42 unit+API tests passing**).
- **Total debugging time:** **41 minutes** (~8.2 min / bug).
- **Cases where agent's first hypothesis was WRONG:** **2** (documented in Bug 2 and Bug 3 below).

---

## Bug 1 – Malformed `X-Teacher-Id` header allows deleting `teacher-demo` classrooms (Time: 9 min)
| Step | Notes |
|---|---|
| **1. Reproduce** | Sent `DELETE /api/classes/:id` with `X-Teacher-Id: "evil; DROP TABLE Classroom;"` against a classroom owned by `teacher-demo` $\rightarrow$ server returned **204** and deleted the classroom! Failing test added in `server/tests/bug-hunt-regression.test.ts:13`. |
| **2. Isolate** | Traced `DELETE /api/classes/:id` $\rightarrow$ `getCallerId(req)` in `server/src/middleware/caller.ts:15`. |
| **3. Hypothesis** | `CALLER_ID_PATTERN.test(raw) ? raw : DEFAULT_DEMO_TEACHER_ID` silently falls back to `teacher-demo` when regex fails, accidentally granting default-teacher ownership to malformed headers. Confirmed by reading line 15. |
| **4. Fix** | Added `validateCallerHeader` middleware in `server/src/middleware/caller.ts` mounted in `server/src/app.ts` returning HTTP **400** for invalid non-empty `X-Teacher-Id` headers; `getCallerId` only defaults when the header is absent. |
| **5. Regression** | Bug 1 test turned GREEN (`400` + classroom stays in DB); all 8 `security.test.ts` tests remain GREEN. |

---

## Bug 2 – Case-insensitive duplicate enrollment bypass (`Nguyễn An` vs `nguyễn an`) (Time: 10 min)
| Step | Notes |
|---|---|
| **1. Reproduce** | `POST /api/classes/join` with `"Nguyễn An"` (201), then `"nguyễn an"` $\rightarrow$ returned **201** instead of **409**, creating 2 duplicate rows for the same student! Failing test in `bug-hunt-regression.test.ts:34`. |
| **2. Isolate** | Checked `server/src/routes/enrollment.routes.ts:28` (`prisma.enrollment.findUnique`) and `server/prisma/schema.prisma` (`@@unique([classroomId, studentName])`). |
| **3. Hypothesis** | **Agent's 1st guess (WRONG):** *"Zod schema is not trimming `studentName`, causing trailing spaces to bypass uniqueness."* **Why wrong:** Tested `"nguyễn an"` with zero extra spaces — still returned 201, and `enrollment.schema.ts` already calls `.trim()`. **Hypothesis 2 (CONFIRMED):** SQLite's default binary collation on `@@unique` is case-sensitive (`'N' !== 'n'`), so `findUnique` misses lowercase variants. |
| **4. Fix** | Queried existing enrollments for `classroomId` and checked `studentName.toLowerCase()` case-insensitively before creating, returning HTTP **409**. |
| **5. Regression** | Bug 2 test turned GREEN (`409`, DB count = 1); all `enrollments.test.ts` tests remain GREEN. |

---

## Bug 3 – Whitespace-only `teacherName: "    "` saves empty string instead of default (Time: 8 min)
| Step | Notes |
|---|---|
| **1. Reproduce** | `POST /api/classes` with `{ name: "Lớp Vật lý 10", subject: "Vật lý", grade: "Lớp 10", teacherName: "    " }` $\rightarrow$ returned `201` with `teacherName: ""` instead of `"Giáo viên bộ môn"`. Failing test in `bug-hunt-regression.test.ts:57`. |
| **2. Isolate** | Traced `createClassroomSchema` in `server/src/schemas/class.schema.ts:32`. |
| **3. Hypothesis** | **Agent's 1st guess (WRONG):** *"Prisma `@default("Giáo viên bộ môn")` isn't triggering because `undefined` was passed."* **Why wrong:** Logged `parseResult.data.teacherName` — it was `""`, NOT `undefined`! Zod `.default(...)` only applies when input is `undefined`, not when `"    ".trim()` becomes `""`. **Hypothesis 2 (CONFIRMED):** A `.transform()` is needed to replace trimmed-empty strings with the default (while keeping `undefined` untouched on partial `PUT` updates!). |
| **4. Fix** | Replaced `.default(...)` with `.transform((val) => (val === undefined ? undefined : val.length > 0 ? val : "Giáo viên bộ môn"))` on `teacherName` (and same for `schedule`) in `server/src/schemas/class.schema.ts`. |
| **5. Regression** | Bug 3 test turned GREEN (`"Giáo viên bộ môn"`), and `PUT` partial updates in `classes.test.ts` do not overwrite existing `teacherName`. |

---

## Bug 4 – Zero, negative, and fractional classroom IDs return 404 instead of 400 (Time: 7 min)
| Step | Notes |
|---|---|
| **1. Reproduce** | `GET /api/classes/0`, `GET /api/classes/-5`, `GET /api/classes/1.5` all returned HTTP **404** (hitting SQLite) instead of HTTP **400**. Failing test in `bug-hunt-regression.test.ts:69`. |
| **2. Isolate** | `server/src/routes/class.routes.ts:58,142,181` used `Number.isNaN(Number(req.params.id))`. |
| **3. Hypothesis** | `Number("0")`, `Number("-5")`, and `Number("1.5")` are valid finite numbers, so `isNaN` is `false` even though autoincrement DB IDs must be positive integers. Confirmed by reading lines 58/142/181. |
| **4. Fix** | Added `parsePositiveInt(raw)` checking `Number.isInteger(parsed) && parsed > 0` across `GET/PUT/DELETE /api/classes/:id`. |
| **5. Regression** | Bug 4 test turned GREEN (`400` for `0`, `-5`, `1.5`); all existing `404` tests for `999999` remain GREEN. |

---

## Bug 5 – Leading whitespace bypasses CSV formula-injection guard (Time: 7 min)
| Step | Notes |
|---|---|
| **1. Reproduce** | `escapeCsvCell(" =CMD|' /C calc'!A0")` returned `" =CMD|' /C calc'!A0"` without a leading `'`. Failing test in `bug-hunt-regression.test.ts:79`. |
| **2. Isolate** | `FORMULA_PREFIX = /^[=+\-@\t\r]/` in `server/src/utils/csv.ts:1`. |
| **3. Hypothesis** | Anchored `^` without `\s*` fails when an attacker prepends one or more spaces before `=` or `+`. Confirmed on line 1. |
| **4. Fix** | Updated regex to `/^\s*[=+\-@]|^[\t\r]/` (1-line diff). |
| **5. Regression** | Bug 5 test turned GREEN (`"' =CMD|' /C calc'!A0"` and `"'  +SUM(A1,B1)"` quoted); all `roster-export.test.ts` tests remain GREEN. |
