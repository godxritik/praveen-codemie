# Code Review Report

## Task Overview

- **Jira Task Key:** TAS-1
- **Review Date:** 2026-12-22
- **Review Scope:** Lightweight review of the React and Node.js application in `todoApp/` created for TAS-1 (add, view, edit, delete, toggle status, filter, LocalStorage persistence). Checked against `requirements.md`, `design.md`, and `implementation.md`.
- **Review Verdict:** APPROVED_WITH_COMMENTS

## Review Summary

The implementation is small, readable, and matches the acceptance criteria. Task logic is pure and isolated in `todoModel.js`. Storage access is isolated in `storage.js`, which validates data on load and never throws on save. React escapes all task text, so no raw HTML is rendered (NFR-005). No hardcoded credentials or sensitive data were found.

The main concern is persistence: when LocalStorage contains partly invalid entries, they are dropped silently and then permanently removed on the next save. This weakens FR-007 ("restored exactly as they were") in the corrupted-data case. The remaining items are minor server and wording issues. No blocking defects were found.

Test coverage was not reviewed because the user instructed that no tests be written or executed.

## Reviewed Files

| File | Relevant Changes Reviewed |
|------|---------------------------|
| `todoApp/src/App.jsx` | State, add, toggle, delete, edit save, filter, notices, save orchestration |
| `todoApp/src/lib/todoModel.js` | Pure task functions: create, update, toggle, delete, filter, normalize |
| `todoApp/src/lib/storage.js` | Load and save with validation, error handling, storage access guard |
| `todoApp/src/components/TodoItem.jsx` | Task row, inline `EditRow`, edit keyboard handling |
| `todoApp/src/components/TodoForm.jsx` | Add form, validation feedback, input clearing |
| `todoApp/src/components/FilterBar.jsx` | Filter buttons and `aria-pressed` state |
| `todoApp/src/main.jsx` | React bootstrap |
| `todoApp/server/index.js` | Express server, `/api/health`, static serving, SPA fallback |
| `todoApp/vite.config.js` | React and Tailwind plugins, `/api` proxy |
| `todoApp/package.json` | Scripts and dependencies |

Not reviewed in detail: `todoApp/index.html` and `todoApp/src/index.css` (entry markup and a single Tailwind import). `README.md` and `.gitignore` were excluded as documentation and configuration.

## Review Findings

| Finding ID | Severity | File and Line | Description | Recommendation |
|------------|----------|---------------|-------------|----------------|
| CR-001 | MEDIUM | [storage.js](/C:/Users/RitikGaur/Desktop/praveen-codemie/todoApp/src/lib/storage.js:51) | `loadTasks` silently drops entries that fail `isValidTask`, and it returns `error: null` when this happens. The next `saveTasks` then writes the filtered list, so the invalid entries are permanently lost without any notice. This conflicts with FR-007 and AC-013 for partly corrupted data. | When any entry is dropped, return a notice such as "Some saved tasks were invalid and have been removed." Optionally keep the raw value under a backup key before the next save. |
| CR-002 | LOW | [server/index.js](/C:/Users/RitikGaur/Desktop/praveen-codemie/todoApp/server/index.js:22) | The SPA fallback calls `res.sendFile` without a callback. If `dist/` is missing (for example, `npm start` before `npm run build`), the user gets a generic 404 and no guidance. The `app.listen` call on line 25 also has no `error` handler, so a busy port (`EADDRINUSE`) produces a raw stack trace. | Check that `dist/index.html` exists at startup and print a clear message telling the user to run `npm run build`. Add an `error` handler to the listener to print a readable port-in-use message. |
| CR-003 | LOW | [storage.js](/C:/Users/RitikGaur/Desktop/praveen-codemie/todoApp/src/lib/storage.js:31) | The unavailable-storage message "Storage is unavailable. Tasks will not be saved." differs from the wording in `design.md` section 8.6: "Your tasks cannot be saved in this browser. Changes will last only until you close this page." The design wording also tells the user that changes remain in memory until the tab closes, which the current message does not. | Align the message with design section 8.6, or record the wording change in `implementation.md` section 5. |

Counts: CRITICAL 0, HIGH 0, MEDIUM 1, LOW 2.

## Requirements and Design Alignment

- **FR-001 to FR-005 (add, view, edit, delete, toggle):** Implemented. Empty and whitespace-only input is rejected (AC-002). An empty edit keeps the original title and shows a notice (EC-002). Edit cancels on Escape and on Cancel (AC-006).
- **FR-006 (filters):** Implemented. Filters are view-only (BR-003).
- **FR-007 (persistence):** Implemented for valid data and quota or access failures. Partly corrupted data is not preserved (see CR-001).
- **Design section 8.3 (interactions):** Matches. Edit starts with focus and the input pre-filled. Enter saves and Escape cancels.
- **Design section 8.4 (state):** Matches. Only one task can be in edit mode at a time, and the first edit is discarded. This is intended behavior.
- **Design section 8.8 (accessibility):** Matches. Each control has a `aria-label` that includes the task text.
- **Design section 8.6 (messages):** The unavailable-storage wording differs (see CR-003).
- **Stack deviation:** `design.md` D-001 specifies vanilla HTML, CSS, and JS. The implementation uses React and Tailwind on the frontend and Express on the backend, as requested by the user. `implementation.md` section 5 records this, so it is not a defect. `design.md` itself is outdated and was not changed in this review.
- **Open question OQ-007 (filtered view):** A task that is toggled while the Active or Completed filter is active disappears immediately. This matches the current implementation and is recorded in `requirements.md` as an open question. It is not reported as a defect.

## Recommendations

1. **(CR-001, recommended before QA)** Surface a notice when entries are dropped during load, so the user knows data was removed.
2. **(CR-002, optional)** Improve startup messages for a missing build and a busy port.
3. **(CR-003, optional)** Align the storage-unavailable message with design section 8.6, or document the change.
4. Complete the manual browser check listed in `implementation.md` section 7. This review did not run the UI.

## Final Verdict

**APPROVED_WITH_COMMENTS.** There are no CRITICAL or HIGH findings. CR-001 is MEDIUM and should be addressed, but it does not block QA. CR-002 and CR-003 are optional LOW improvements.

Blocking findings: none.
Optional improvements: CR-001 (recommended), CR-002, CR-003.
