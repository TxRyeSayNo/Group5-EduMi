# UI Exploration & Selection – Classrooms Screen (Lab 06 – Part A)

## Design Prompt Used
```text
Design the "Classrooms" screen for EduMi, a web app for university & high-school teachers and students.
Users need to: view/search classrooms, create/edit/delete a classroom, and join a classroom with a 6-character code.
Data shown: class name, 6-character class code badge, subject, grade, teacher name, schedule, description.
Sample data (Vietnamese):
- "Ôn thi Đại học Môn Toán K12" – MAT12A – Toán học · Lớp 12 – Thầy Nguyễn Văn Nam – Thứ 2, 4 (19:30 - 21:00)
- "IELTS Writing & Speaking 6.5+" – ENG65B – Tiếng Anh · Lớp 11 – Cô Trần Minh Anh – Thứ 3, 6 (18:30 - 20:00)
- "Lập trình Python & Tư duy AI cơ bản" – CS101C – Tin học · Đại học – TS. Lê Hoàng Phúc – Thứ 7 (08:30 - 11:00)
Style: clean, friendly, mobile-first, lots of white space, one primary colour (teal #0f766e) and one accent colour (amber).
Use React + TypeScript. Components only, no backend, mock data in a separate file.
```

## Two Explored Options
- **Option A (`docs/ui/option-a.png`):** Compact table/list layout — one classroom per row, filter chips on top.
- **Option B (`docs/ui/option-b.png`):** Responsive card grid — prominent subject/grade pill + 6-character class code badge, quick join bar on top, action buttons on each card.

## Objective Voting Matrix (PRD Criteria, 1–3 scale)
| Criterion (from `docs/PRD.md`) | Option A (List) | Option B (Cards) |
|---|---|---|
| Primary user completes main flow (create/join/view detail) in fewest taps | 2 | 3 |
| Most important data (`code`, `subject`, `schedule`) visible at a glance | 2 | 3 |
| Usable on 375 px mobile screen without horizontal scrolling | 1 (table overflows horizontally) | 3 (stacks cleanly to 1 column) |
| Easy to integrate into existing Vite codebase (no extra heavy dependencies) | 3 | 3 |
| **Total** | **8 / 12** | **12 / 12** |

## Team Decision
**Selected: Hybrid of Option B (Card Grid + prominent class code badge + hero header) combined with Option A's top search & subject filter toolbar.**
Reason: Students on mobile (375 px) can immediately spot the 6-character class code and join/open details without horizontal scrolling, while teachers keep one-click search and subject filters from Option A.
