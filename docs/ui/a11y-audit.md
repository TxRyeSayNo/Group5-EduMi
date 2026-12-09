# Accessibility & Responsive Audit Report (Lab 06 – Part C)

## Top 5 Issues Found & Fixed
| # | Severity | Location | Issue Found | Fix Applied |
|---|---|---|---|---|
| 1 | HIGH | `client/src/components/JoinClassroomBar.tsx` & `ClassroomDetailModal.tsx` | Inputs relied only on `placeholder` without visible `<label>` elements | Added explicit visible `<label htmlFor="...">` for `join-student-name`, `join-class-code`, `classroom-search`, `assignment-title`, and `assignment-due` |
| 2 | HIGH | `client/src/App.css` | `outline: none` on `:focus` removed keyboard focus indicator | Removed `outline: none` and added high-contrast `:focus-visible { outline: 3px solid #0f766e; outline-offset: 2px; }` on all interactive elements |
| 3 | HIGH | `JoinClassroomBar.tsx` & `App.css` | Hardcoded `width: 200px` / `220px` inputs caused horizontal overflow at 375 px mobile width; hardcoded hex `#64748b` in `ClassroomDetailModal.tsx` | Replaced inline styles with CSS classes using `tokens.css` variables (`var(--color-gray-500)` contrast 7.56:1, `minmax(0, 1fr)` grid, 0 px horizontal overflow at 375 px) |
| 4 | MED | `client/src/components/ClassroomDetailModal.tsx` | Modal could not be dismissed with the `Escape` key and lacked `aria-labelledby` | Added `Escape` keydown listener, `aria-labelledby="modal-classroom-title"`, and `role="alert"` / `role="status"` live regions on alerts |
| 5 | MED | `client/src/pages/ClassroomsPage.tsx` | Missing `<main>` landmark, skip-link, and `aria-pressed` state on filter toggle chips | Added skip-to-content link, `<main id="main-content">`, `role="group"` + `aria-pressed` on subject filter chips |

## Verification Checklist
- [x] **375 px (iPhone SE):** Verified via Playwright at `375×667` — `scrollWidth <= clientWidth` (0 px horizontal scroll).
- [x] **Keyboard navigation:** All form inputs, filter chips, card actions, and modal controls reachable with `Tab`/`Shift+Tab`/`Enter`/`Escape`, with visible focus ring.
- [x] **Labels:** 100% of `<input>`, `<select>`, `<textarea>` elements have associated visible `<label>`.
- [x] **Colour contrast ($\ge 4.5:1$):** All token pairs in `client/src/styles/tokens.css` meet WCAG AA (`#0f766e` on `#fff` = 5.47:1; `#4b5563` on `#fff` = 7.56:1; `#b91c1c` on `#fff` = 6.47:1; `#92400e` on `#fef3c7` = 6.72:1).
- [x] **Zero hardcoded hex codes** in components or `App.css` (all tokens centralized in `client/src/styles/tokens.css`).
- [x] **Zero server changes:** `git diff --stat feat/us-06-assignment-reminders -- server/` is completely empty.
