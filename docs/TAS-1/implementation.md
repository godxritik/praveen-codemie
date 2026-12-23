# Implementation Report

- **Jira Task Key:** TAS-1
- **Task Summary:** Todo task management (add, view, edit, delete, complete, filter, persist)
- **Phase:** Implementation
- **Status:** COMPLETED (build and server smoke check only; see Section 6)

## 1. Inputs Reviewed

- [requirements.md](./requirements.md): FR-001 to FR-007, NFR-001 to NFR-006, AC-001 to AC-014
- [design.md](./design.md): file plan and behavior. Its vanilla stack (D-001) is superseded by the user's React and Node.js choice (see Section 5).

## 2. Implementation Summary

- **Frontend:** React 19 with Tailwind CSS 4, built with Vite 8.
- **Backend:** Node.js with Express 5. It serves the built app, provides `GET /api/health`, and falls back to `index.html` for non-API GET requests.
- **Persistence:** Browser LocalStorage under key `todo-app.tasks.v1`, as required by AC-014. The backend stores no tasks.

## 3. Files

| File | Purpose |
|------|---------|
| `todoApp/package.json` | Scripts (`dev`, `build`, `start`, `start:dev`) and dependencies |
| `todoApp/vite.config.js` | React and Tailwind plugins; `/api` proxy to port 3001 |
| `todoApp/index.html` | Vite entry page |
| `todoApp/src/main.jsx` | React bootstrap |
| `todoApp/src/index.css` | Tailwind import |
| `todoApp/src/App.jsx` | Task state, filter, edit mode, notices, save orchestration |
| `todoApp/src/components/TodoForm.jsx` | Add-task form with label and validation |
| `todoApp/src/components/FilterBar.jsx` | All, Active, Completed buttons with `aria-pressed` |
| `todoApp/src/components/TodoItem.jsx` | Task row and inline edit row |
| `todoApp/src/lib/todoModel.js` | Pure task functions |
| `todoApp/src/lib/storage.js` | LocalStorage load and save with validation |
| `todoApp/server/index.js` | Express server |
| `todoApp/README.md` | Setup, run, and structure |
| `todoApp/.gitignore` | Excludes `node_modules/` and `dist/` |
| `docs/project-overview.md` | Project overview and tech stack |

Files modified in `docs/`: `progress.md` only. `requirements.md` and `design.md` were not changed.

## 4. Requirement Coverage

| Acceptance Criterion | Implementation |
|----------------------|----------------|
| AC-001 Add a task | `handleAdd` in `App.jsx` calls `createTask` |
| AC-002 Reject empty input | `normalizeTitle` trims; empty input shows "Please enter a task." |
| AC-003 View all tasks | Filter `all` renders every task |
| AC-004 Empty state | "No tasks yet. Add one above." |
| AC-005 to AC-006 Edit | `EditRow`: Enter saves, Escape or Cancel exits without change |
| Edit to empty | Keeps the original title and shows "Task text cannot be empty." |
| Delete | `handleDelete` removes the task and saves |
| AC-007 Toggle status | Checkbox calls `toggleTaskStatus`; completed items are struck through |
| AC-008 to AC-010 Filters | `filterTasks` for All, Active, Completed; `aria-pressed` reflects state |
| AC-011 to AC-014 Persistence | `saveTasks` on each change; `loadTasks` in the `useState` initializer |

Non-functional: native checkboxes and buttons with `focus-visible` rings and labelled inputs (NFR-004); a `role="status"` notice region; responsive layout with `max-w-xl`; React escapes all task text (NFR-005).

## 5. Deviations from Design

1. **Stack.** D-001 (vanilla HTML/CSS/JS) is superseded by React and Tailwind on the frontend and Node.js on the backend, as requested by the user.
2. **Backend role.** AC-014 requires LocalStorage persistence. The user chose to keep it, so the Node backend only serves the app and a health endpoint.
3. **Storage messages.** `loadTasks()` returns a readable message for corrupted or unavailable storage. Design 5.4 said to fail silently.
4. **Empty-title edit.** On an empty edit, the app exits edit mode and restores the original title with a notice.

## 6. Verification

| Check | Result |
|-------|--------|
| `npm run build` (Vite production build) | PASSED (exit code 0; 21 modules) |
| Node server smoke check: `GET /api/health` returns `{"status":"ok"}`; `GET /some/route` returns `index.html` | PASSED |
| Tests | Not written and not executed, per the user's instruction |
| Lint | No linter configured. Not applicable. |
| Browser run of the UI | NOT RUN |

## 7. Known Limitations

- Browser behavior of add, edit, delete, toggle, filter, and refresh persistence has not been exercised. Please check these manually.
- Multi-tab use is last-write-wins.
- Open questions in `requirements.md` Section 12 remain non-blocking. Defaults used: no title length limit and no delete confirmation.

## 8. Ready for QA

Yes, after a manual browser check of the flows in Section 4.
