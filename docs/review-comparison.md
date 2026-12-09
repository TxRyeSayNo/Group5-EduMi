# Review Comparison Report – Group 5 (EduMi · Session 8)

> Mini research question: **How does AI code review compare with human code review on our real code?**

## 1. Setup
- **PR reviewed:** `feat/us-07-export-roster-csv` (~151 lines, 4 files — US-07: Export Class Roster CSV) & companion security/enrollment routes *(Note: when paired live with Team X in class, paste the peer team's PR link here and append their rows to Section 2)*.
- **Human reviewers:** 5 team members (split across `routes/`, `utils/`, `components/`, `tests/` + PRD AC check); total time spent: **100 person-minutes** (20 min × 5 reviewers, completed *before* running AI review).
- **AI reviewer:** Claude Code (`code-reviewer` subagent + Lab 08 prompt in `plan mode`, no access to human comments); total time spent: **4 minutes**.
- **Judged by:** Author team (every comment graded for validity `Y/N` and severity `H/M/L`).

---

## 2. Results (Every Comment Graded)

| # | Comment summary | Category* | File:line | Found by | Valid? | Severity | Notes |
|---|---|---|---|---|---|---|---|
| H1 | `[security]` `validateCallerHeader` falls back to `teacher-demo` on malformed `X-Teacher-Id` header, allowing impersonation | security | `server/src/middleware/caller.ts:15` | **Both** (H1 & A1) | **Y** | **H** | Confirmed & fixed in `bug-hunt` Bug 1 (`400`) |
| H2 | `[correctness]` Duplicate enrollment check is case-sensitive (`Nguyễn An` vs `nguyễn an`), violating uniqueness intent in US-03 | correctness | `server/src/routes/enrollment.routes.ts:28` | **Human** | **Y** | **H** | Fixed in `bug-hunt` Bug 2 (`409`) |
| H3 | `[ux]` `"📥 Xuất CSV"` anchor in `ClassroomDetailModal.tsx` uses inline `style={{ textDecoration: "none" }}` instead of `tokens.css` class, violating `CLAUDE.md` UI rules | ux | `client/src/components/ClassroomDetailModal.tsx:261` | **Human** | **Y** | **M** | Caught by reading `CLAUDE.md` UI rules |
| H4 | `[ux]` Export CSV button stays active even when `detail.studentCount === 0`; should disable or show empty-roster hint | ux | `client/src/components/ClassroomDetailModal.tsx:258` | **Human** | **Y** | **L** | Logged as nice-to-have UX improvement |
| H5 | `[correctness]` Whitespace-only `teacherName: "   "` trims to `""` instead of falling back to `"Giáo viên bộ môn"` | correctness | `server/src/schemas/class.schema.ts:32` | **Human** | **Y** | **M** | Fixed in `bug-hunt` Bug 3 |
| H6 | `[api-design]` `GET/PUT/DELETE /api/classes/:id` accepts `0` and `-5` (returns 404 instead of 400 Invalid ID) | api-design | `server/src/routes/class.routes.ts:58` | **Both** (H6 & A2) | **Y** | **M** | Fixed in `bug-hunt` Bug 4 |
| H7 | `[tests]` Missing negative test for `DELETE /api/classes/:id/enrollments/export` invalid HTTP method | tests | `server/tests/roster-export.test.ts:68` | **Human** | **N** | – | Invalid: Express default 404 handler already covers unknown method/route |
| H8 | `[readability]` Rename `raw` parameter in `escapeCsvCell` to `cellValue` for clarity | readability | `server/src/utils/csv.ts:6` | **Human** | **Y** | **L** | Minor naming suggestion |
| H9 | `[docs]` Update `README.md` API list to mention `/api/classes/:id/enrollments/export` | docs | `README.md:38` | **Human** | **Y** | **L** | Valid follow-up doc update |
| A1 | `[security]` Invalid `X-Teacher-Id` silently falls back to `teacher-demo` instead of returning 400 | security | `server/src/middleware/caller.ts:15` | **Both** (H1 & A1) | **Y** | **H** | Also caught by humans |
| A2 | `[api-design]` Non-positive integer IDs (`0`, `-5`, `1.5`) pass `Number.isNaN()` and query Prisma unnecessarily | api-design | `server/src/routes/class.routes.ts:58` | **Both** (H6 & A2) | **Y** | **M** | Also caught by humans |
| A3 | `[security]` `FORMULA_PREFIX` regex `/^[=+\-@\t\r]/` misses leading space before `=` (e.g. `" =CMD()"`) in Excel/Calc CSV formula injection | security | `server/src/utils/csv.ts:1` | **AI** | **Y** | **H** | **Only AI caught this!** Fixed in `bug-hunt` Bug 5 |
| A4 | `[tests]` `roster-export.test.ts` checks `res.status === 403` for non-owner but does not assert response body contains `{ error }` | tests | `server/tests/roster-export.test.ts:64` | **AI** | **Y** | **L** | Valid test-hardening suggestion |
| A5 | `[performance]` `buildRosterCsv` builds the whole CSV in memory; suggest Node.js streaming (`Readable`) for 100k+ rows | performance | `server/src/utils/csv.ts:20` | **AI** | **N** | – | **False positive:** PRD scope is 20–60 students/class; streaming adds complexity with zero benefit |
| A6 | `[performance]` `findMany` in `GET /api/classes` filters `?q=` in JS instead of DB index | performance | `server/src/routes/class.routes.ts:36` | **AI** | **N** | – | **False positive:** Intentional for Vietnamese Unicode case-insensitive match on SQLite (< 50 rows) |
| A7 | `[security]` `Content-Disposition` filename interpolates `classroom.code` — potential HTTP header injection | security | `server/src/routes/enrollment.routes.ts:116` | **AI** | **N** | – | **False positive:** `classroom.code` is strictly generated from `[A-Z0-9]{6}`, never user-controlled |

*Categories: correctness, security, performance, readability, tests, api-design, ux, docs.*

---

## 3. Summary Numbers

| Metric | Formula | Human | AI |
|---|---|---:|---:|
| Total comments | Count | **9** | **7** |
| Valid comments | `Valid = Y` | **8** | **4** |
| **Precision** | `Valid ÷ Total` | **88.9%** (8/9) | **57.1%** (4/7) |
| High-severity valid findings | `Valid = Y & Sev = H` | **2** | **2** |
| Overlap (found by both) | `Found by = Both` | **2** | **2** |
| Valid findings found **only** by this side | `Valid & !Overlap` | **6** | **2** |
| Time spent | Person-minutes | **100 min** | **4 min** |
| **Valid findings per 10 min** | `Valid ÷ Time × 10` | **0.80** | **10.00** |

### Breakdown by Category (Valid Findings)

| Category | Human valid | AI valid | AI false positives |
|---|---:|---:|---:|
| `correctness` | **2** | 0 | 0 |
| `security` | 1 | **2** | 1 |
| `api-design` | 1 | 1 | 0 |
| `ux` | **2** | 0 | 0 |
| `tests` | 0 | **1** | 0 |
| `performance` | 0 | 0 | **2** |
| `readability` | 1 | 0 | 0 |
| `docs` | 1 | 0 | 0 |

- **Where humans were better:** `correctness` (2 vs 0 — Vietnamese case-insensitive duplicate rule & whitespace default) and `ux` (2 vs 0 — inline styles vs `tokens.css` & empty-roster button UX).
- **Where AI was better:** `security` edge cases (caught leading-whitespace CSV formula injection bypass A3 that all 5 humans missed!) and raw speed (10.0 valid findings / 10 min vs 0.80).

---

## 4. Concrete Examples
- **One comment AI made that humans missed (`A3 – [security]`, High):**
  > `"[security] server/src/utils/csv.ts:1 – FORMULA_PREFIX /^[=+\\-@\\t\\r]/ does not match a leading space before '=' (e.g. ' =CMD()'), which LibreOffice Calc still evaluates as a formula. Suggest changing the regex to /^\\s*[=+\\-@]|^[\\t\\r]/."`
- **One comment humans made that AI missed (`H2 – [correctness]`, High):**
  > `"[correctness] server/src/routes/enrollment.routes.ts:28 – SQLite unique index on (classroomId, studentName) is case-sensitive, so 'Nguyễn An' and 'nguyễn an' can both enroll in the same class. Suggest comparing studentName.toLowerCase() before insert and returning 409."`
- **One AI comment that was wrong / false positive (`A5 – [performance]`):**
  > `"[performance] server/src/utils/csv.ts:20 – buildRosterCsv concatenates all rows in memory; switch to a Node Transform stream for 100k+ students."` — **Why wrong:** Per `docs/problem-statement.md`, classes have 20–60 students; streaming complicates code for an imaginary scale.

---

## 5. Our Heuristics for Trusting AI Review (Data-Backed)
1. **Use AI as a fast first-pass security & edge-case scanner, never as the sole approver:** AI achieved **10.0 valid findings / 10 min** and caught a High-severity regex bypass (`A3`) all 5 humans missed, but its precision was only **57.1%** (3/7 false positives).
2. **Always verify AI `[performance]` warnings against real PRD scale before changing code:** **2/2 (100%)** of AI's `[performance]` comments (`A5`, `A6`) were false positives ignoring our 20–60 student class size and SQLite Vietnamese-matching constraint.
3. **Rely on humans (not AI) for business-logic `[correctness]` and `[ux]`:** Humans found **4/4 (100%)** of the valid `correctness` and `ux` bugs (`H2`, `H3`, `H4`, `H5`) because AI did not verify subtle Vietnamese case-folding rules or design-token UX conventions.
4. **Exploit-verify every AI `[security]` finding before patching:** AI found 2 real High security issues (`A1`, `A3`) AND 1 false positive (`A7` header injection on server-generated `[A-Z0-9]{6}` code) — reading the data source (user input vs. server constant) prevents wasted work.
5. **Pair AI review with a failing regression test:** Every valid finding from both sides (`H1/A1`, `H2`, `H5`, `H6/A2`, `A3`) was confirmed by writing a failing test in `server/tests/bug-hunt-regression.test.ts` before editing source code.

---

## 6. Methodological Limitations
- Data is from one feature PR (~151 lines) + companion routes in a single repository.
- Author team knew which comments came from AI vs. humans (potential grading bias).
- Results depend on one model (Claude Code), one prompt/subagent configuration, and one team's familiarity with the codebase.
