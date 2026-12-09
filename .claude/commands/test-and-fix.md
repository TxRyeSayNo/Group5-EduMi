---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
allowed-tools: Bash(npm test *) Read Grep Glob Edit
---
Run `npm test $ARGUMENTS`.

If all tests pass, reply with a one-line summary (test count and duration) and stop.

If tests fail:
1. Summarise each failure in one line (`test name -> reason`).
2. Fix the SOURCE code (`server/src/` or `client/src/`). Do NOT edit files under `server/tests/`, `client/src/__tests__/`, or `e2e/`.
   If you believe a test is wrong or contradicts `docs/PRD.md`, stop immediately and explain why instead of editing the test.
3. Re-run `npm test $ARGUMENTS`. Repeat at most 3 times.

Finish with:
- A Markdown table of failures and fixes (`Test | Root Cause | Fix`),
- The exact list of source files changed,
- Any remaining failures you could not fix within 3 attempts.
