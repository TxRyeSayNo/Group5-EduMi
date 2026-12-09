# Automations – EduMi Virtual Classroom (Group 5)

## Repetition Audit (Part A)
Over Sessions 2–4, we reviewed our PR descriptions, `docs/notes/`, and AI Engineering Logs and identified the highest-frequency repeated workflows:

| Repeated task | Frequency (2 weeks) | Avg. time per run | Automation chosen |
|---|---|---|---|
| Run failing tests, diagnose root cause, fix source code, re-run | 7 times | ~12 min | Slash command (`/test-and-fix`) |
| Review branch diff against `docs/PRD.md` & `CLAUDE.md` before opening a PR | 6 times | ~15 min | Subagent (`code-reviewer`) |
| Scaffold a new REST resource (Zod schema + Express router + Supertest tests) | 4 times | ~25 min | Skill (`/new-endpoint`) |
| Open `http://localhost:5173` in a browser to verify a UI flow & take PR screenshot | 5 times | ~10 min | MCP Server (`playwright` in `.mcp.json`) |

---

## 1. `/test-and-fix` (Slash Command)

### Goal
Replaces the repeated manual loop of running `npm test`, reading Vitest/Supertest stack traces, prompting the agent to fix source code without touching tests, and re-running until green (done 7 times across Labs 3–4).

### Design
- **Type:** Project-scoped slash command (`.claude/commands/test-and-fix.md`)
- **Input:** Optional test file path or filter pattern via `$ARGUMENTS` (e.g. `server/tests/assignments.test.ts`)
- **Output:** Summary table (`Test | Root Cause | Fix`), list of modified source files, and any unresolved failures after 3 retries
- **Tools allowed:** `Bash(npm test *)`, `Read`, `Grep`, `Glob`, `Edit` — scoped strictly to running tests and editing source files
- **Why a slash command (not a subagent):** We want each edit visible and reviewable in the main conversation session so the driver can approve every change in default mode.

### How to run it
In Claude Code from the repository root:
```text
/test-and-fix
/test-and-fix server/tests/assignments.test.ts
```
*(Restart Claude Code after pulling the branch if `/test-and-fix` does not appear in the `/` menu.)*

### Before vs. after
| Metric | Manual prompting | With `/test-and-fix` |
|---|---|---|
| Time to resolve 3 failing API tests (measured) | ~12 min (3–4 prompt turns + copy-pasting errors) | ~3.5 min (single `/test-and-fix` invocation) |
| Test integrity | Agent occasionally tried loosening an assertion in `tests/` | 0 unauthorized edits to `server/tests/` or `e2e/` |
| Output consistency | Free-form prose | Consistent failure $\rightarrow$ fix Markdown table ready for PR notes |

### Safety
- **Forbidden actions:** Never edits files in `server/tests/`, `client/src/__tests__/`, or `e2e/`; never runs arbitrary shell commands without approval; never loops indefinitely.
- **How enforced:**
  - `allowed-tools` pre-approves only `Bash(npm test *)`, not general `Bash` (so `rm`, `git push`, `npx prisma migrate` still require explicit human approval).
  - Hard cap of **at most 3 retries** stops infinite fix loops.
  - Explicit prompt instruction forbids modifying tests, verified afterwards with `git diff -- server/tests`.
- **Known gap:** The `Edit` tool is not path-restricted by Claude Code frontmatter, so the "do not edit `tests/`" rule is enforced by prompt + human review in default mode + `git diff`, rather than a filesystem sandbox.

---

## 2. `code-reviewer` (Subagent)

### Goal
Automates pre-PR diff review against `docs/PRD.md` acceptance criteria, `CLAUDE.md` conventions, test quality (weak-test hunt), and security hygiene (Zod validation, no `.env` leaks, no `console.log`, no `any`).

### Design
- **Type:** Project-scoped subagent (`.claude/agents/code-reviewer.md`)
- **Input:** Current feature branch (`git diff main...HEAD`)
- **Output:** Structured severity-ranked findings (`[severity HIGH/MED/LOW] file:line - problem - suggested fix`) ending with `Ready for PR: yes/no`
- **Tools allowed:** `Read, Grep, Glob, Bash` with explicit `disallowedTools: Write, Edit`
- **Why a subagent (not a slash command):** Diff review reads many files and long diffs; isolating it in a subagent keeps the main coding context clean and enforces an independent reviewer persona.

### How to run it
In Claude Code on any feature branch before opening a PR:
```text
@agent-code-reviewer review my branch before I open the PR
```
Or in natural language:
```text
Use the code-reviewer subagent on my branch.
```

### Before vs. after
| Metric | Manual self-check | With `code-reviewer` subagent |
|---|---|---|
| Pre-PR diff review time (measured) | ~15 min (manual grep for `console.log`, checking PRD ACs & types) | ~3 min (1 invocation, structured line-by-line report) |
| Defects caught before human review | Frequently missed minor edge cases or weak assertions | Caught missing `404` checks, `console.log` leftovers, and scope creep before pushing |
| Context window usage | Reviewing in main session filled context quickly | Isolated in subagent; only final findings return to main session |

### Safety
- **Forbidden actions:** Must NEVER create, edit, or delete files, nor push/commit changes.
- **How enforced:**
  - `Write` and `Edit` are excluded from `tools` AND explicitly listed in `disallowedTools: Write, Edit`.
  - Prompt restricts commands strictly to read-only inspection (`git diff`, `git log`, `git status`, `npm test`).
- **Known gap:** Because `Bash` is allowed (needed for `git diff main...HEAD` and `npm test`), a misbehaving command could theoretically modify files via shell redirection (`sed -i`, `echo >`). We mitigate this by running Claude Code in **default permission mode** so every `Bash` command requires human approval before execution, and verifying `git status` is clean afterward.

---

## 3. `/new-endpoint` (Skill with Templates)

### Goal
Standardizes adding a new REST resource (Zod schema + Express router + Supertest tests) so every feature follows EduMi's exact error format (`{ "error": "..." }`) and strict TypeScript rules without repeating boilerplate instructions.

### Design
- **Type:** Project-scoped skill (`.claude/skills/new-endpoint/SKILL.md` + `templates/`)
- **Input:** Plural resource name via `$ARGUMENTS` (e.g. `/new-endpoint assignments`)
- **Output:** Plan awaiting approval, followed by `server/src/schemas/<resource>.schema.ts`, `server/src/routes/<resource>.routes.ts`, registration in `server/src/app.ts`, and `server/tests/<resource>.test.ts`
- **Controls:** `disable-model-invocation: true` so only a human can trigger multi-file scaffolding.

### How to run it
```text
/new-endpoint assignments
```

### Before vs. after
| Metric | Manual prompting | With `/new-endpoint` skill |
|---|---|---|
| Time to scaffold schema + route + tests | ~25 min (plus fixing mismatched error formats) | ~7 min (matches repo conventions on first try) |
| Convention consistency | Occasional drift (`any` types, missing 404/400 shapes) | Mirrors verified templates in `.claude/skills/new-endpoint/templates/` |

### Safety
- `disable-model-invocation: true` prevents the agent from spontaneously generating new endpoints.
- Requires showing a plan and waiting for explicit `"OK"` before writing any file.
- Forbids modifying `client/` or adding npm dependencies without permission.

---

## 4. Playwright MCP Server (`.mcp.json`)

### Goal
Allows Claude Code to launch a real Chromium browser against `http://localhost:5173`, exercise UI flows end-to-end, verify DOM updates, and capture screenshots for PR descriptions without manual clicking.

### Design
- **Type:** Official stdio MCP server registered at project scope in `.mcp.json` (`npx @playwright/mcp@latest`)
- **Input:** Natural-language browser verification instructions
- **Output:** Live DOM observations, console/network checks, and verification screenshots
- **Cross-platform note:** Committed in `.mcp.json` with relative/standard `npx` invocation and empty `env: {}` (no API keys or machine-specific paths). On Windows if `npx` fails to spawn, wrap with `cmd /c npx @playwright/mcp@latest`.

### How to run it
1. Start the dev server in a separate terminal (`npm run dev`), or ask Claude Code to start it.
2. Start `claude` in the repo root and approve the project `.mcp.json` server when prompted.
3. Verify connection with `/mcp` (status: `Connected`), then prompt:
   ```text
   Use the Playwright MCP tools to open http://localhost:5173, open a classroom's
   details modal, create a new assignment due tomorrow, verify the "< 24h" reminder
   badge appears, and take a screenshot.
   ```

### Before vs. after
| Metric | Manual browser check + screenshot | With Playwright MCP |
|---|---|---|
| UI smoke test & screenshot per PR | ~10 min (manual clicks, form fill, crop screenshot) | ~2–3 min (automated navigation, assertion, screenshot) |

### Safety
- **Source trust:** Uses only the official `@playwright/mcp` package from Microsoft/Playwright.
- **Secrets:** Zero API keys or credentials stored in `.mcp.json`.
- **Prompt injection risk:** A browser MCP server reads external web content that could contain untrusted instructions. We restrict usage strictly to `http://localhost:5173`, require per-tool approval in default mode, and never combine external web browsing with file-write or `git push` permissions in the same session.
