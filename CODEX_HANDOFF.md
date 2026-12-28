# Codex work handoff

Use this note together with the repository and the handoff archive for continuing the same work on another computer.

## Project and current state

- Repository: NewAPI, branch `main`, based on commit `bb8f1b5` (`fix: match API key action button heights`).
- Local development preview: `http://127.0.0.1:13002/` (when the dev server is running).
- The current working tree contains substantial uncommitted work across backend token code and the web UI. Do not reset, checkout over, or discard it.
- The worktree had 56 tracked files modified and 4 new source/test files before this handoff note. A transient untracked `screenlog.0` is deliberately excluded from the portable archive.
- The currently configured git remote is `https://github.com/woaidollar/new-api.git`. The handoff does not commit or push changes.

## Latest completed work

The latest task was to align task-log typography with the audit-log page:

- On `/usage-logs/task`, pagination labels (`总计`, row count, and `每页行数`) match `/usage-logs/audit` at 13px, muted foreground color, regular weight.
- The page-size value is 12px, matching audit logs.
- Task-log table data text uses the audit table's 13px muted foreground and regular weight. Column headers retain matching 13px size and muted color.
- Main style file: `web/src/styles/workspace-shell.css`.
- The preceding task also enabled debounced automatic filtering for task/drawing logs (task ID, channel ID, and date changes) and removed the Search button, in `web/src/features/usage-logs/components/task-logs-filter-bar.tsx`.

## Verification at handoff

- Focused Vitest file `src/features/usage-logs/components/__tests__/task-logs-filter.test.tsx`: 2 tests passed.
- Oxlint and Oxfmt checks passed on the task-log filter and associated test files.
- Oxfmt check passed for `web/src/styles/workspace-shell.css`; `git diff --check` passed.
- Local preview was checked: the task Search button is absent, editing task ID updates the URL automatically, and task pagination/data styles compute to the audit-log values.
- Full web type check (`bun check -b`) reports 4 existing errors outside this change:
  - `src/features/pricing/__tests__/marketplace-pricing-table.test.tsx` lines 103 and 108: matcher can return `undefined`.
  - `src/features/usage-logs/audit/__tests__/viewer.test.tsx` line 466: possible undefined access.
  - `src/features/wallet/index.tsx` line 230: `waffoMinTopup` is undefined.

## User preferences and workflow

- Communicate in Chinese.
- For UI changes, follow the user's named reference page and screenshots closely. Typography, colors, spacing, alignment, wrapping behavior, and borders matter; avoid gratuitously enlarging or bolding text.
- The user expects direct implementation in the local NewAPI project and wants changes visible in the local preview. Check the relevant local page when possible.
- Preserve unrelated work in the dirty tree. Do not assume unfinished files are safe to revert.
- Read and follow the repository `AGENTS.md` and `web/AGENTS.md` before continuing.

## Resume on another computer

Use the companion `NewAPI-Codex-Handoff-2026-12-16.zip`:

1. Clone the repository and check out base commit `bb8f1b5` (branch `main`).
2. Extract the archive. From its root, apply `worktree.patch` to the repository root with `git apply /path/to/worktree.patch`.
3. Copy the archive's `new-files/` directory into the repository root, preserving its paths.
4. Open the restored repository in Codex and ask it to read `CODEX_HANDOFF.md`, `AGENTS.md`, and `web/AGENTS.md`, then continue from the latest user request.

The archive carries the tracked diff and the four new source/test files. It excludes dependency folders, local environment files, and the transient `screenlog.0`.
