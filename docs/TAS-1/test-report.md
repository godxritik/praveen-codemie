# Test Execution Report

## 1. Task Overview

- **Jira Task Key:** TAS-1
- **Task Summary:** Todo task management (add, view, edit, delete, complete, filter, persist)
- **Testing Date:** 2026-12-22
- **Testing Type:** Unit Testing
- **Testing Framework:** Vitest 5.1.2 (added as a dev dependency; the project had no test framework)
- **Application Directory:** `todoApp/`
- **Overall Test Result:** PASSED

## 2. Testing Scope

**Tested components (pure logic and storage adapter, no DOM):**

- `todoApp/src/lib/todoModel.js`: `normalizeTitle`, `createTask`, `updateTaskTitle`, `toggleTaskStatus`, `deleteTask`, `filterTasks`.
- `todoApp/src/lib/storage.js`: `loadTasks`, `saveTasks`, and the `STORAGE_KEY` contract.

**Requirements and acceptance criteria covered:**

- FR-001 and AC-001 and AC-002 (add, reject empty input).
- FR-003 (edit title, status unchanged) and EC-002 (empty edit keeps title).
- FR-004 and EC-009 (delete).
- FR-005, AC-008, and AC-009 (toggle status).
- FR-006, AC-010, AC-011, and AC-012 (All, Active, and Completed filters), plus EC-008.
- FR-007, AC-013, and AC-014 at the data layer (save and load round trip), EC-005 (quota failure), and EC-006 (corrupted data).
- BR-002 (new tasks are Active) and BR-003 (filters do not modify data).

**Excluded functionality and reasons:**

- React components (`App`, `TodoForm`, `FilterBar`, `TodoItem`, `EditRow`) and the UI behavior for AC-004, AC-005, AC-006, and AC-007. These need a DOM test environment such as jsdom and React Testing Library. Those were not added because the requested scope is unit tests and the project had no such tooling.
- Express server (`server/index.js`). It is integration-level and was smoke-checked during implementation.
- Browser refresh and reopen behavior (AC-013 and AC-014 at the UI level). This needs a browser.

## 3. Test Environment

- **Runtime:** Node.js v26.13.0 (Windows, win32-x64).
- **Testing framework:** Vitest 5.1.2. Vitest was selected because it reads the existing `vite.config.js` and needs no extra configuration.
- **Test configuration:** No separate config file. Vitest uses the project's `vite.config.js`. Tests run in the default Node environment.
- **Execution commands:**
  - `npm test` (runs `vitest run`, the script added to `todoApp/package.json`).
  - `npm install -D vitest` (dependency installation).
- **Mocks and test dependencies:**
  - `localStorage` is replaced per test with an in-memory object using `vi.stubGlobal` and restored with `vi.unstubAllGlobals`. No real browser storage is used.
  - Fixed ISO timestamps are used instead of the current clock, so tests are deterministic.
  - Task IDs are checked with `expect.any(String)`, because `generateId` uses `crypto.randomUUID`.

## 4. Test Execution Summary

| Metric | Result |
|--------|--------|
| New Tests Written | 35 test cases in 2 files. Counted as 27 in `todoModel.test.js` and 8 in `storage.test.js`. Parameterized rows are counted individually by Vitest. |
| Existing Tests Modified | 0 (no tests existed before this task) |
| Total Tests Discovered | 35 |
| Total Tests Executed | 35 |
| Passed Tests | 35 |
| Failed Tests | 0 |
| Skipped Tests | 0 |
| Pass Percentage | 100% (35 of 35 executed) |
| Execution Duration | 199 ms total run time (Vitest reported transform 61%, import 21%, tests 12%, worker 6%) |

Results of newly written tests and the entire suite are the same here, because the new tests are the only tests in the project.

## 5. Test Case Details

| Test Case ID | Requirement ID | Test Scenario | Test Data | Expected Result | Actual Result | Status |
|--------------|----------------|---------------|-----------|-----------------|---------------|--------|
| TC-001 | FR-001 | normalizeTitle trims surrounding whitespace | `'  Buy milk  '` | `'Buy milk'` | As expected | PASSED |
| TC-002 | AC-002 | normalizeTitle returns empty for invalid input (5 rows) | `'   '`, `''`, `null`, `undefined`, `42` | `''` | As expected | PASSED (5 executions) |
| TC-003 | FR-001, BR-002 | createTask creates an Active task with trimmed text and timestamps | `'  Buy milk '` | `{title:'Buy milk', status:'active', createdAt, updatedAt}` | As expected | PASSED |
| TC-004 | FR-001 | createTask generates a unique id per task | `'One'`, `'Two'` | Different ids | As expected | PASSED |
| TC-005 | AC-002 | createTask returns null for empty or missing input (3 rows) | `''`, `'   '`, `undefined` | `null` | As expected | PASSED (3 executions) |
| TC-006 | FR-003 | updateTaskTitle changes only the matching task title and updatedAt | Task `a` renamed to `'  Buy oat milk '` | Trimmed title and new updatedAt on `a` only | As expected | PASSED |
| TC-007 | FR-003 | updateTaskTitle keeps the status | Completed task `b` renamed | Status stays `completed` | As expected | PASSED |
| TC-008 | EC-002 | updateTaskTitle returns the original list for an empty title | `'   '` | Same array reference | As expected | PASSED |
| TC-009 | FR-003 | updateTaskTitle does not mutate its input | Snapshot compared after update | Input unchanged | As expected | PASSED |
| TC-010 | FR-005, AC-008 | toggleTaskStatus marks an Active task as Completed | Task `a` | `status: 'completed'`, new updatedAt | As expected | PASSED |
| TC-011 | FR-005, AC-009 | toggleTaskStatus marks a Completed task as Active | Task `b` | `status: 'active'`, new updatedAt | As expected | PASSED |
| TC-012 | FR-005 | toggleTaskStatus leaves other tasks unchanged | Toggle `a` | Tasks `b` and `c` equal to originals | As expected | PASSED |
| TC-013 | FR-005 | toggleTaskStatus returns an equal list for an unknown id | `'missing'` | List unchanged | As expected | PASSED |
| TC-014 | FR-004 | deleteTask removes only the matching task | Delete `b` | Ids `['a', 'c']` | As expected | PASSED |
| TC-015 | EC-009 | deleteTask on the last task returns an empty list | Delete `a` from a single-task list | `[]` | As expected | PASSED |
| TC-016 | FR-004 | deleteTask keeps all tasks for an unknown id | `'missing'` | Length 3 | As expected | PASSED |
| TC-017 | FR-006 | filterTasks returns every task for "all" | `'all'` | Length 3 | As expected | PASSED |
| TC-018 | FR-006, AC-011 | filterTasks returns only Active tasks | `'active'` | Ids `['a', 'c']` | As expected | PASSED |
| TC-019 | FR-006, AC-012 | filterTasks returns only Completed tasks | `'completed'` | Ids `['b']` | As expected | PASSED |
| TC-020 | EC-008 | filterTasks returns an empty list when nothing matches | Active-only list, filter `'completed'` | `[]` | As expected | PASSED |
| TC-021 | BR-003 | filterTasks returns a new array, not the stored list | `'all'` | Different array reference | As expected | PASSED |
| TC-022 | FR-007, AC-013, AC-014 | saveTasks stores under the key and loadTasks returns the same data | Two tasks, one completed | Stored JSON equals input; load returns `{tasks, error: null}` | As expected | PASSED |
| TC-023 | AC-004 | loadTasks returns an empty list with no error when nothing is stored | Empty storage | `{tasks: [], error: null}` | As expected | PASSED |
| TC-024 | EC-006 | loadTasks reports corrupted JSON | `'{not json'` | Empty list and corrupted message | As expected | PASSED |
| TC-025 | EC-006 | loadTasks treats a non-array payload as corrupted | `{id:'a'}` (object) | Empty list and corrupted message | As expected | PASSED |
| TC-026 | EC-006 | loadTasks drops invalid entries and keeps valid ones | Bad status, blank title, missing createdAt, `null`, `'text'` alongside one valid task | Only the valid task | As expected | PASSED |
| TC-027 | EC-005 | Storage unavailable: loadTasks returns a message, saveTasks returns false | `localStorage` undefined | Message and `false`, no throw | As expected | PASSED |
| TC-028 | EC-005 | loadTasks reports a read failure | `getItem` throws | `'Saved tasks could not be read.'` | As expected | PASSED |
| TC-029 | EC-005 | saveTasks returns false on quota error without throwing | `setItem` throws `QuotaExceededError` | `false` | As expected | PASSED |

Note: the rows above sum to 35 Vitest executions. TC-002 counts as 5, TC-005 as 3, and TC-026 is a single test that checks five invalid entries together.

## 6. Test File Summary

| Test File Path | Action | Component Tested | Test Cases |
|----------------|--------|------------------|------------|
| `todoApp/src/lib/todoModel.test.js` | Created | `todoModel.js` | TC-001 to TC-021 (27 executions) |
| `todoApp/src/lib/storage.test.js` | Created | `storage.js` | TC-022 to TC-029 (8 executions) |
| `todoApp/package.json` | Modified (script and devDependency only) | Test tooling | Added `test` script (`vitest run`) and `vitest` devDependency |

## 7. Code Coverage

| Coverage Type | Percentage |
|---------------|------------|
| Statement Coverage | Not Measured |
| Branch Coverage | Not Measured |
| Function Coverage | Not Measured |
| Line Coverage | Not Measured |

**Reason:** The coverage provider (`@vitest/coverage-v8`) is not installed. It was not added because the task did not require new tooling. Coverage would only cover the two tested modules, not React components or the server. Coverage figures are not estimated.

## 8. Identified Defects

No application defects were detected within the tested scope (the pure model and storage adapter). No test failed on the first run, and no test was changed to make it pass.

Related observation from the code review, not a test failure: TC-026 confirms that `loadTasks` drops invalid entries silently. This matches the current behavior. It also matches CR-001 in [codeReview.md](/C:/Users/RitikGaur/Desktop/praveen-codemie/docs/TAS-1/codeReview.md). If CR-001 is fixed, TC-026 should be updated to expect the new notice.

## 9. Requirements Traceability Matrix

| Requirement ID | Acceptance Criteria ID | Test Case IDs | Verification Status |
|----------------|------------------------|---------------|---------------------|
| FR-001 | AC-001 | TC-001, TC-003, TC-004 | Verified (data layer) |
| FR-001 | AC-002 | TC-002, TC-005 | Verified (data layer) |
| FR-002 | AC-003 | TC-022, TC-026 | Partially verified (load path). Rendering is not unit tested. |
| FR-002 | AC-004 | TC-023 | Partially verified (empty data). The "No tasks yet" message is a UI check. |
| FR-003 | AC-005 | TC-006, TC-007 | Verified (data layer). Saving the new text to storage is covered by the TC-022 round trip. |
| FR-003 | AC-006 | None | Not unit testable. Cancel is a UI interaction (`EditRow`), so it needs component or browser tests. |
| FR-004 | AC-007 | TC-014, TC-016 | Verified (data layer). The "does not reappear after refresh" check needs a browser. |
| FR-005 | AC-008 | TC-010 | Verified (data layer) |
| FR-005 | AC-009 | TC-011 | Verified (data layer) |
| FR-006 | AC-010 | TC-017 | Verified (data layer) |
| FR-006 | AC-011 | TC-018 | Verified (data layer) |
| FR-006 | AC-012 | TC-019 | Verified (data layer) |
| FR-007 | AC-013 | TC-022 | Partially verified. Storage round trip is covered. The browser refresh is not. |
| FR-007 | AC-014 | TC-022 | Partially verified. The browser close and reopen is not unit testable. |

Requirements that need UI or browser verification: AC-004 (rendering), AC-005 (UI edit), AC-006 (cancel), AC-007 (UI refresh), AC-013 and AC-014 (browser refresh and reopen). NFR-001 to NFR-006 are not unit testable (accessibility, performance, and compatibility need other tools).

## 10. Known Limitations

- **Unexecuted or untested:** React components (`App.jsx`, `TodoForm.jsx`, `FilterBar.jsx`, `TodoItem.jsx`) have no unit tests. This includes the Enter and Escape edit behavior, the empty-edit notice, and the aria labels.
- **Server:** `server/index.js` has no automated tests. It was only smoke-checked during implementation.
- **Environment:** Tests run in the Node environment with a stubbed `localStorage`. They do not run in a real browser.
- **Coverage:** Not measured (see Section 7).
- **Pending verification:** The manual browser check from `implementation.md` section 7 is still outstanding.
- **Unrelated failures:** None. There were no existing tests before this task.

## 11. Final Testing Conclusion

- **Overall outcome:** PASSED. All 35 unit tests passed. None were skipped or failed.
- **Functional correctness (within scope):** The task model (create, edit, toggle, delete, filter) and the storage adapter (save, load, corrupted data, unavailable storage, quota error) behave as the requirements describe.
- **Confirmed defects:** None.
- **Regression results:** No existing tests were present. The new suite is the baseline for future changes.
- **Recommendations:**
  1. Complete the manual browser check for the UI behavior listed in Section 9.
  2. If the team wants UI coverage, add jsdom with React Testing Library in a later task. This covers AC-004 to AC-007.
  3. If CR-001 is fixed, update TC-026.
  4. Add coverage reporting if the team wants a percentage metric.
- **Readiness for the next phase:** Ready for the next phase, with the manual browser verification and the known limitations above.
