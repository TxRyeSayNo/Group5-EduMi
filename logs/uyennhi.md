# AI Engineering Log – UyenNhi (Group 5 – EduMi)

> Individual. File: `logs/uyennhi.md` in the team repo. At least **one entry per week** from Session 3.
> The goal is to show that you **directed, checked and understood** the agent's work. Short and honest beats long and polished.

## Entries

### 2026-12-02 – US-04 Search and Filter Classrooms
- **Goal:** Implement US-04 so users can search classrooms by keyword (case-insensitive) and filter by subject via `GET /api/classes?q=&subject=`, showing `"No classrooms found"` when nothing matches.
- **Key prompt(s):**
  - Plan mode: `"Implement US-04 from docs/PRD.md. Follow CLAUDE.md. Make a step-by-step plan with numbered steps and AC verification. Keep the change as small as possible."`
  - Build: `"Implement only step 1 of docs/notes/us-04.md. Stop after step 1 and tell me how to verify it."`
- **What the agent did:** Added `?q=` and `?subject=` filtering to `GET /api/classes` in `server/src/routes/class.routes.ts`, updated `fetchClassrooms` in `client/src/api/classes.ts`, and created `ClassroomSearchBar.tsx` with 300 ms debounce and subject chips on branch `feat/us-04-search-filter` (plan saved in `docs/notes/us-04.md`).
- **What I checked:**
  - Verified `npm run build` across both `server/` and `client/` (0 errors).
  - Tested live API queries: `?q=ai` matched 2 classrooms case-insensitively (AC1); `?subject=Toán học` filtered strictly by subject; `?q=&subject=all` returned all classrooms; `?q=zzz-nonexistent-999` returned `[]` and UI displayed `"No classrooms found"` (AC2).
  - Test-merged `feat/us-04-search-filter` with `feat/us-03-student-enrollment` to confirm zero conflicts.
- **What was wrong / what I changed:**
  - Rejected adding `lodash` for debouncing/filtering; used plain `window.setTimeout` with a named constant `SEARCH_DEBOUNCE_MS = 300` and native `Array.filter`.
  - Fixed an unnecessary comment edit (`// Filter & Search states (US-04)`) near the join widget state in `ClassroomsPage.tsx` that caused a merge conflict with US-03.
- **What I learned:** Even a single unnecessary comment change next to another pair's code can cause a merge conflict — strictly scoping diffs saves review and merge time.

---

## Final reflection (Session 10, ~1 page)
*(To be completed in Session 10)*
