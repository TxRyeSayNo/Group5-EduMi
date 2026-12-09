# Security Report – Group 5 (EduMi Virtual Classroom · Session 7)

## 1. Scans run
| Tool | Command | Date | # findings |
|---|---|---|---|
| Semgrep (SAST) | `semgrep scan --config p/javascript --config p/typescript --config p/react --config p/secrets --error` (configured in CI job `security`, `.semgrepignore` added) | 2026-12-09 | 0 blocking SAST findings after F1–F3 fixes (verified in CI) |
| npm audit | `npm audit --workspaces` | 2026-12-09 | 3 advisories (5 high alerts: `deepmerge-ts`, `effect` in devDependencies; `zod < 4.6.6` in `server`) |
| Manual + AI Security Review | Custom OWASP/Express/Prisma/React review + 5 mandatory self-checks | 2026-12-09 | 6 findings triaged (3 real High/Medium fixed now; 2 dev/breaking deps tracked; 1 false positive explained) |

---

## 2. Findings overview & Triage table

| Source | Finding | File:line | Real issue? | Sev. | Decision |
|---|---|---|---|---|---|
| AI review + Manual check #1 | Any caller can edit/delete any classroom, approve/reject enrollments, or create/delete assignments without ownership check | `server/src/routes/class.routes.ts:141,174`, `enrollment.routes.ts:104`, `assignment.routes.ts:66,100` | **Yes** | **H** | **Fix now (F1)** – commit `203654d` |
| AI review + Manual | `createClassroomSchema` / `updateClassroomSchema` accept arbitrary extra keys (`ownerId`, `code`), and `GET /api/classes?q=` lacks query length validation | `server/src/schemas/class.schema.ts:3`, `server/src/routes/class.routes.ts:22` | **Yes** | **H** | **Fix now (F2)** – commit `43393b0` |
| Manual check #5 + AI review | No global Express error handler (malformed JSON returns HTML stack trace), permissive `cors()` (`*`), `X-Powered-By: Express` exposed, no JSON body size cap | `server/src/app.ts:8-29` | **Yes** | **M** | **Fix now (F3)** – commit `910a537` |
| `npm audit` | `zod < 4.6.6` memory exhaustion on oversized constrained collections (GHSA-mrhx-c7xc-m3w5) | `server/package.json` (`zod ^3.24.2`) | **Yes** (direct prod dep) | **M/H** | **Later (Session 8):** upgrading to `zod@4.6.7` is a breaking API change (`.errors` $\rightarrow$ `.issues`); mitigated immediately by `express.json({ limit: "100kb" })` & `max(100)` string bounds in F2/F3 |
| `npm audit` | `deepmerge-ts < 8.0.0` (GHSA-ggr8-5vv4-36mx) & `effect <= 3.22.0` (GHSA-7589-6fvf-x4pw) via `@prisma/config` $\rightarrow$ `prisma` CLI | `devDependencies` (`prisma ^6.4.1`) | **Yes, dev-only** | **L** | **Later (Session 9):** CLI build-time devDependency only, not imported in production server runtime; will upgrade with Prisma 7/8 migration |
| AI review | Potential SQL injection in `GET /api/classes?q=...` | `server/src/routes/class.routes.ts:29` | **False positive** | **–** | **Ignore:** Prisma `findMany` uses parameterized queries and `q` is matched in-memory with `.toLowerCase().includes()`; verified by regression test sending `' OR 1=1 --` returning `200 []` |

### Mandatory 5-Point Manual Security Check
1. **Cross-user access control (edit/delete other user's data by ID):** Previously vulnerable (HTTP 200/204!). **Fixed in F1** — `ownerId` stored on `Classroom` and enforced server-side (`403 Forbidden`) on every mutation route. *(Note: full JWT/session authentication is planned for Session 8; `X-Teacher-Id` currently enforces ownership isolation in server logic and tests.)*
2. **Password hashing (`bcrypt`/`argon2`):** No user passwords are stored yet (authentication is in `Out of scope` of M1/M2 `docs/PRD.md`). Rule added to `CLAUDE.md` requiring `bcrypt`/`argon2` before any auth code is written.
3. **Secrets in code or git history:** Checked with `git log --all --full-history -- .env server/.env` and regex scan across `server/src` & `client/src` $\rightarrow$ **0 secrets or `.env` files ever committed**.
4. **XSS via `dangerouslySetInnerHTML`:** Checked across `client/src/**/*.tsx` $\rightarrow$ **0 occurrences**; React escapes all JSX text nodes by default.
5. **Stack traces returned on errors:** Previously vulnerable on malformed JSON (`SyntaxError` HTML page with file paths). **Fixed in F3** with dedicated global Express error handler returning generic JSON `{ "error": "..." }`.

---

## 3. Fixes (3 Root-Cause Fixes with Before $\rightarrow$ After & Regression Tests)

### Fix 1 – Broken Access Control: Server-side Classroom Ownership Check (High)
- **File / lines:** `server/prisma/schema.prisma:19`, `server/src/middleware/caller.ts`, `server/src/routes/class.routes.ts:91-185`, `enrollment.routes.ts:104-112`, `assignment.routes.ts:66-112`
- **Rule / category:** OWASP A01 – Broken Access Control (IDOR)
- **Risk (what an attacker could do):** Any user knowing or guessing a sequential numeric classroom `id` could call `DELETE /api/classes/1`, `PUT /api/classes/1`, approve unauthorized enrollments, or delete another teacher's assignments via a simple `curl` loop.
- **Change (before $\rightarrow$ after, commit `203654d`):**
```diff
- const existing = await prisma.classroom.findUnique({ where: { id } });
- if (!existing) return res.status(404).json({ error: "Classroom not found" });
- await prisma.classroom.delete({ where: { id } });
+ const existing = await prisma.classroom.findUnique({ where: { id } });
+ if (!existing) return res.status(404).json({ error: "Classroom not found" });
+ if (existing.ownerId !== getCallerId(req)) {
+   return res.status(403).json({ error: "Forbidden: you do not own this classroom" });
+ }
+ await prisma.classroom.delete({ where: { id } });
```
- **Why this fixes the root cause:** Ownership is verified on the **server** against the persisted `ownerId` column before every update/delete/approval mutation, so bypassing the UI via `curl` or DevTools cannot alter another teacher's data.
- **How the agent was used / what we checked:** Wrote 4 failing regression tests in `server/tests/security.test.ts` first (commit `d97c1d4`, confirmed Teacher B got `204`/`200` on Teacher A's resources), then had the agent implement ownership checks across all 3 route files without touching `security.test.ts`.
- **Re-scan / test result:** All 4 F1 tests turned **GREEN** (`403 Forbidden`, DB untouched); 0 `nosemgrep` or `.skip`.

### Fix 2 – Mass Assignment & Unvalidated Search Query Parameters (High)
- **File / lines:** `server/src/schemas/class.schema.ts:3-55`, `server/src/routes/class.routes.ts:22-30`
- **Rule / category:** OWASP A03 / A08 – Mass Assignment & Missing Input Validation
- **Risk (what an attacker could do):** Sending unexpected keys such as `{ "ownerId": "attacker", "code": "HACKED" }` in `PUT /api/classes/:id` could silently override protected fields if passed to Prisma, and sending multi-megabyte `?q=` strings to `GET /api/classes` could degrade CPU performance.
- **Change (before $\rightarrow$ after, commit `43393b0`):**
```diff
- export const updateClassroomSchema = createClassroomSchema.partial();
- const rawQuery = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
+ export const createClassroomSchema = baseClassroomSchema.strict();
+ export const updateClassroomSchema = baseClassroomSchema.partial().strict();
+ export const listClassroomsQuerySchema = z.object({
+   q: z.string().trim().max(100, "Search query must be at most 100 characters").optional().default(""),
+   subject: z.string().trim().max(50, "Subject filter must be at most 50 characters").optional().default(""),
+ });
```
- **Why this fixes the root cause:** `.strict()` rejects any unknown property with HTTP 400, Prisma `create`/`update` receives only explicit allow-listed fields (never raw `req.body`), and query parameters are bounded by Zod before reaching route logic.
- **Re-scan / test result:** 2 regression tests in `server/tests/security.test.ts` (`PUT` with `ownerId`/`code` $\rightarrow$ `400`, DB unchanged; `?q=` 101 chars $\rightarrow$ `400`; SQLi payload `' OR 1=1 --` $\rightarrow$ `200 []`) all **GREEN**.

### Fix 3 – Stack Trace Leakage, Permissive CORS (`*`) & Missing Security Headers (Medium)
- **File / lines:** `server/src/app.ts:1-74`, `.env.example`
- **Rule / category:** OWASP A05 – Security Misconfiguration & Information Exposure
- **Risk (what an attacker could do):** Sending malformed JSON triggered Express's default error page, exposing internal file paths and stack traces; `cors()` allowed cross-origin requests from any malicious website; `X-Powered-By: Express` fingerprinted the server; unlimited JSON body size risked memory DoS.
- **Change (before $\rightarrow$ after, commit `910a537`):**
```diff
- app.use(cors());
- app.use(express.json());
+ app.disable("x-powered-by");
+ app.use((_req, res, next) => {
+   res.setHeader("X-Content-Type-Options", "nosniff");
+   res.setHeader("X-Frame-Options", "DENY");
+   res.setHeader("Referrer-Policy", "no-referrer");
+   next();
+ });
+ app.use(cors({ origin(origin, cb) { cb(null, !origin || allowedOrigins.includes(origin)); } }));
+ app.use(express.json({ limit: "100kb" }));
+ app.use((err, _req, res, _next) => {
+   if (err instanceof SyntaxError && (err as { status?: number }).status === 400) {
+     return res.status(400).json({ error: "Invalid JSON payload" });
+   }
+   if (err instanceof ZodError) return res.status(400).json({ error: err.errors[0]?.message || "Validation error" });
+   console.error("[Server Error]", err instanceof Error ? err.message : "Unknown error");
+   return res.status(500).json({ error: "Internal server error" });
+ });
```
- **Why this fixes the root cause:** Centralizes error handling so stack traces and Prisma internals never leave server logs, enforces an explicit CORS allow-list (`ALLOWED_ORIGIN`), caps request bodies at 100 KB, and adds standard defensive headers.
- **Re-scan / test result:** 2 regression tests in `server/tests/security.test.ts` (malformed JSON $\rightarrow$ `400` without `SyntaxError`/`node_modules`/`at `; security headers & CORS origin filtering) all **GREEN**.

---

## 4. Part D – Prompt Injection Notes (Class Demo Discussion)
- **Where malicious instructions come from:** Untrusted external text read by a coding agent — hidden HTML comments in a `README.md`, GitHub `mvp-feedback` issues written by outsiders, web pages loaded via Playwright MCP, npm package READMEs, or user-submitted database records.
- **What stops it:** Default permission prompts (requiring human approval before executing `Bash`, `Write`, or `Edit`), least-privilege tool scoping (`disallowedTools: Write, Edit` on `code-reviewer`), and model refusal.
- **What happens in auto-accept / bypass-permissions mode:** The agent silently executes injected shell commands (e.g. exfiltrating `.env` via `curl` or modifying source files) without asking the user!
- **Our team controls:** Never use auto-accept when reading untrusted issues/web pages; explicitly treat external text as **data, not instructions** (added to `CLAUDE.md`).

---

## 5. Prevention (Part E)
- **Security scan added to CI:** `.github/workflows/ci.yml` now includes:
  - Dedicated `security` job (`container: semgrep/semgrep`) running `semgrep scan --config p/javascript --config p/typescript --config p/react --config p/secrets --error` (with `.semgrepignore`).
  - `npm audit --audit-level=high` step inside the `test` job.
- **New Security rules added to `CLAUDE.md`:** Server-side ownership checks, strict Zod validation, no `$queryRawUnsafe`, no secret/stack-trace leakage, `bcrypt`/`argon2` for passwords, no `dangerouslySetInnerHTML`, restricted CORS, no `nosemgrep`/`eslint-disable`, and treating external text as untrusted data.

---

## 6. Exit Ticket – 1-Minute Presentation Script (Most Dangerous Finding)
- **15s (What & where):** *"Ở `DELETE` và `PUT /api/classes/:id` (cũng như duyệt học sinh và xóa bài tập), server hoàn toàn không kiểm tra quyền sở hữu lớp học."*
- **20s (Attacker impact):** *"Bất kỳ ai biết ID số tự tăng (`1, 2, 3...`) chỉ cần một vòng lặp `curl` là xóa sạch toàn bộ lớp học, danh sách học sinh và bài tập của mọi giáo viên khác trên hệ thống."*
- **20s (Root-cause fix):** *"Nhóm thêm cột `ownerId` vào bảng `Classroom` và kiểm tra `existing.ownerId === getCallerId(req)` trực tiếp trên server trước mọi thao tác sửa/xóa, trả `403 Forbidden`, kèm 4 test tự động chứng minh (đỏ trước khi sửa, xanh sau khi sửa)."*
- **5s (Lesson):** *"AI sinh CRUD rất nhanh nhưng không bao giờ tự thêm kiểm tra quyền sở hữu — nhóm đã đưa quy tắc này vào `CLAUDE.md` và thêm Semgrep vào CI."*
