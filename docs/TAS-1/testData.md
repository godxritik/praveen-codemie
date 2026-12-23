# TAS-1 Test Data

This file lists the input data and expected results for each test case in:

- todoModel.test.js
- storage.test.js

## Shared Fixtures

**Timestamps**

| Name | Value |
|---|---|
| NOW | `2026-01-01T00:00:00.000Z` |
| LATER | `2026-01-02T00:00:00.000Z` |

**Task list `makeTasks()`** (used by most `todoModel` tests)

| id | title | status | createdAt | updatedAt |
|---|---|---|---|---|
| a | Buy milk | active | NOW | NOW |
| b | Write report | completed | NOW | NOW |
| c | Call Sam | active | NOW | NOW |

**Valid task `VALID_TASK`** (used by most `storage` tests)

```json
{
  "id": "a",
  "title": "Buy milk",
  "status": "active",
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

---

## 1. todoModel.test.js

### normalizeTitle

| Test case | Input | Expected output |
|---|---|---|
| trims surrounding whitespace | `"  Buy milk  "` | `"Buy milk"` |
| returns empty string for invalid input | `"   "` | `""` |
| (same test) | `""` | `""` |
| (same test) | `null` | `""` |
| (same test) | `undefined` | `""` |
| (same test) | `42` | `""` |

### createTask (FR-001, BR-002)

| Test case | Input | Timestamp | Expected output |
|---|---|---|---|
| creates an Active task with trimmed text | `"  Buy milk "` | NOW | `{ id: <any string>, title: "Buy milk", status: "active", createdAt: NOW, updatedAt: NOW }` |
| generates a unique id for each task | `"One"` then `"Two"` | NOW | Two different `id` values |
| returns null for empty input (AC-002) | `""` | NOW | `null` |
| (same test) | `"   "` | NOW | `null` |
| (same test) | `undefined` | NOW | `null` |

### updateTaskTitle (FR-003)

Uses `makeTasks()`.

| Test case | Task id | New title | Timestamp | Expected result |
|---|---|---|---|---|
| changes only the matching task title and updatedAt | `a` | `"  Buy oat milk "` | LATER | Task `a` has title `"Buy oat milk"` and `updatedAt` LATER. Tasks `b` and `c` are unchanged. |
| keeps the status unchanged (FR-003) | `b` | `"Final report"` | LATER | Task `b` title is `"Final report"`, status remains `completed` |
| returns the original list for an empty title (EC-002) | `a` | `"   "` | LATER | Same list object as input (`toBe`) |
| does not mutate the input array | `a` | `"Changed"` | LATER | Input array equals its original snapshot |

### toggleTaskStatus (FR-005)

Uses `makeTasks()`.

| Test case | Task id | Timestamp | Expected result |
|---|---|---|---|
| marks an Active task as Completed | `a` | LATER | Status `completed`, `updatedAt` LATER |
| marks a Completed task as Active | `b` | LATER | Status `active`, `updatedAt` LATER |
| leaves the other tasks unchanged | `a` | LATER | Tasks `b` and `c` equal their originals |
| returns an equal list when the id does not exist | `missing` | LATER | List equals the input list |

### deleteTask (FR-004)

Uses `makeTasks()` unless noted.

| Test case | Input list | Task id | Expected remaining ids |
|---|---|---|---|
| removes only the task with the given id | a, b, c | `b` | `["a", "c"]` |
| returns an empty list when the last task is deleted (EC-009) | only task `a` | `a` | `[]` |
| keeps all tasks when the id does not exist | a, b, c | `missing` | 3 tasks |

### filterTasks (FR-006, BR-003)

Uses `makeTasks()` unless noted.

| Test case | Filter | Expected result |
|---|---|---|
| returns every task for "all" | `all` | 3 tasks |
| returns only Active tasks (AC-011) | `active` | ids `["a", "c"]` |
| returns only Completed tasks (AC-012) | `completed` | ids `["b"]` |
| returns an empty list when no task matches (EC-008) | `completed`, list contains only active tasks `a` and `c` | `[]` |
| returns a new array, not the stored list | `all` | Result is a new array object, not the input |

---

## 2. storage.test.js

Each test starts with an empty in-memory `localStorage` stub under the key `STORAGE_KEY` (`todo-app.tasks.v1`).

| Test case | Stored value / setup | Call | Expected result |
|---|---|---|---|
| saves under the documented key and loads back unchanged (FR-007, AC-013, AC-014) | Tasks: `[VALID_TASK, { ...VALID_TASK, id: "b", status: "completed" }]` | `saveTasks(tasks)`, then `loadTasks()` | `saveTasks` returns `true`. Stored JSON equals the tasks. `loadTasks()` returns `{ tasks, error: null }`. |
| returns empty list without error when nothing is saved (AC-004) | Nothing stored | `loadTasks()` | `{ tasks: [], error: null }` |
| reports corrupted JSON (EC-006) | `"{not json"` | `loadTasks()` | `{ tasks: [], error: "Saved tasks were corrupted and have been ignored." }` |
| reports a non-array payload as corrupted (EC-006) | `{"id":"a"}` (JSON object, not an array) | `loadTasks()` | `tasks` is `[]`, `error` matches `/corrupted/` |
| drops invalid entries and keeps valid ones | `[VALID_TASK, bad-status, blank-title, no-created, null, "text"]` (see table below) | `loadTasks()` | `tasks` equals `[VALID_TASK]` |
| returns a message when storage is unavailable (EC-005) | `localStorage` set to `undefined` | `loadTasks()`, then `saveTasks([VALID_TASK])` | `loadTasks()` returns `{ tasks: [], error: "Storage is unavailable. Tasks will not be saved." }`. `saveTasks` returns `false`. |
| returns a message when reading storage throws | `getItem` throws `Error("denied")` | `loadTasks()` | `{ tasks: [], error: "Saved tasks could not be read." }` |
| returns false when the quota is exceeded (EC-005) | `setItem` throws `DOMException("quota", "QuotaExceededError")` | `saveTasks([VALID_TASK])` | `false` (no exception thrown) |

**Invalid entries used in "drops invalid entries" test**

| Entry | Reason it is invalid |
|---|---|
| `{ ...VALID_TASK, id: "bad-status", status: "archived" }` | Status is not `active` or `completed` |
| `{ ...VALID_TASK, id: "blank-title", title: "   " }` | Title is blank after trimming |
| `{ ...VALID_TASK, id: "no-created", createdAt: undefined }` | `createdAt` is missing (undefined becomes absent in JSON) |
| `null` | Not an object |
| `"text"` | Not an object |
