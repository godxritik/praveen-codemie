# Technical Design Document

## 1. Task Overview

- **Jira Task Key:** TAS-1
- **Task Summary:** Todo task management (add, view, edit, delete, complete, filter, persist)
- **Design Objective:** Define a client-side, dependency-free web application that lets a user add, view, edit, delete, complete, filter, and persist todo tasks in browser LocalStorage, satisfying FR-001 to FR-007 and NFR-001 to NFR-006.
- **Requirements Document Reference:** [requirements.md](./requirements.md)

## 2. Existing System Analysis

- **Current architecture:** None. The repository (`praveen-codemie`) contains only `docs/TAS-1/` (this design's task folder). No application source, `package.json`, build configuration, test configuration, or CI definition exists. Inspection was performed on the full file list of the repository.
- **Relevant existing components:** None. No modules, endpoints, database schemas, authentication, logging, or test framework exist.
- **Current implementation behavior:** Not Applicable (no implementation).
- **Identified limitations:** No coding conventions, technology stack, or runtime version is established. Decision D-001 (Section 17) selects the stack.
- **Opportunities for component reuse:** Not Applicable. Nothing exists to reuse. Future TAS tasks should reuse the modules proposed here.

## 3. Proposed Solution

Build a single-page application made of static files: one HTML page, one stylesheet, and four plain JavaScript files loaded by classic `<script>` tags. There is no backend, no build step, and no third-party dependencies.

- **Model (`js/todoModel.js`):** Pure functions that create, validate, update, toggle, delete, and filter tasks. No DOM or storage access, so the logic is testable in isolation.
- **Storage (`js/storage.js`):** The only module that touches `window.localStorage`. It loads and saves the task array and handles unavailable storage, quota errors, and corrupted data.
- **View (`js/view.js`):** Renders the task list, filter controls, empty states, and error notices. It uses `textContent` for all user data.
- **Application (`js/app.js`):** Owns the in-memory state, wires events to model and storage operations, and re-renders after each change.

Each functional requirement maps to the model operation (business logic), the view control (interaction), and the storage call (persistence). Requirement mapping is in Section 20.

## 4. Architecture Design

### 4.1 Architectural Approach

Layered, client-only architecture with a single source of truth in memory. The app loads tasks once from storage on startup, mutates an in-memory array through model functions, saves the array after each mutation, and re-renders the view. Storage is the durable copy; memory is the working copy.

### 4.2 Component Interactions

```mermaid
flowchart TD
    Browser[Browser DOM<br/>index.html] --> View[view.js<br/>Rendering and DOM events]
    View -->|user intent| App[app.js<br/>State owner and orchestration]
    App -->|pure operations| Model[todoModel.js<br/>Business rules]
    App -->|load / save| Storage[storage.js<br/>Persistence adapter]
    Storage -->|getItem / setItem| LS[(window.localStorage<br/>key: todo-app.tasks.v1)]
    App -->|render state| View
    CSS[css/styles.css] --> Browser
```

### 4.3 Layer Responsibilities

| Layer | File | Responsibility | Must NOT |
|-------|------|----------------|----------|
| Presentation | `index.html`, `css/styles.css` | Markup, layout, styling | Contain logic or inline scripts |
| View | `js/view.js` | Render, bind DOM events, show messages | Mutate tasks or call storage directly |
| Application | `js/app.js` | State, orchestration, filter state | Build HTML strings or manipulate LocalStorage directly |
| Domain | `js/todoModel.js` | Validation, status rules, filtering | Access DOM or storage |
| Persistence | `js/storage.js` | Read, write, validate stored data | Hold UI state |

### 4.4 System Boundaries

- **Inside the boundary:** The static page and its scripts, running in one browser origin.
- **Outside the boundary:** Any server, other browser origins, other devices, and other users. No network calls are made.

### 4.5 External Integrations

None. The application makes no HTTP requests.

### 4.6 Patterns

- **Single source of truth with unidirectional flow:** events, then model, then storage, then render.
- **Adapter:** `storage.js` wraps `localStorage` so the rest of the code does not depend on it directly. This makes failure handling testable.
- **Namespace module pattern:** Each file attaches to `window.TodoApp`, avoiding globals beyond one name.

Rejected patterns: a state-management library, a virtual DOM, and a component framework. Each adds a dependency without a requirement that needs it (see D-001).

## 5. Detailed Component Design

Legend: **NEW** means a proposed file that does not exist yet. No existing component is modified.

### 5.1 `index.html` (NEW)

- **Responsibility:** Page shell. Contains the title, the Content Security Policy, the task form, the filter bar, the list container, the notice region, and script tags.
- **Required changes:** Create the file.
- **Dependencies:** `css/styles.css`; `js/todoModel.js`, `js/storage.js`, `js/view.js`, `js/app.js` (in this order).
- **Interfaces:** Element IDs used by the view:
  - `#todo-form`: form for adding tasks
  - `#todo-input`: text input (`<label for>` required)
  - `#filter-bar`: container for filter buttons
  - `#todo-list`: `<ul>` for tasks
  - `#empty-state`: paragraph shown when the visible list is empty
  - `#notice`: `aria-live="polite"` region for errors
- **Associated requirements:** FR-001, FR-002, FR-006, NFR-004, NFR-005
- **Content Security Policy:** `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'">`. This forbids inline scripts and styles.

### 5.2 `css/styles.css` (NEW)

- **Responsibility:** Layout, typography, states (completed strike-through, focus styles, empty and error text), and a responsive single-column layout.
- **Required changes:** Create the file.
- **Dependencies:** None.
- **Associated requirements:** NFR-002, NFR-003, NFR-004
- **Notes:** Visible `:focus-visible` outlines are required for keyboard use. Layout uses a max width and fluid sizing so it works on narrow screens.

### 5.3 `js/todoModel.js` (NEW)

- **Responsibility:** Domain rules. Pure, side-effect-free functions. Exposes `TodoApp.Model`.
- **Required changes:** Create the file.
- **Dependencies:** None.
- **Interfaces:**

```javascript
// Status constants
STATUS = { ACTIVE: 'active', COMPLETED: 'completed' }
FILTER = { ALL: 'all', ACTIVE: 'active', COMPLETED: 'completed' }

// Returns trimmed title, or null when empty after trimming (BR-001, AC-002)
normalizeTitle(rawTitle: string): string | null

// Returns a new task { id, title, status: 'active' } (BR-002)
createTask(title: string, idGenerator: () => string): Task

// Returns a new array with the matching task's title replaced; original array untouched
updateTaskTitle(tasks: Task[], id: string, title: string): Task[]

// Returns a new array with the matching task's status toggled active <-> completed (BR-001)
toggleTaskStatus(tasks: Task[], id: string): Task[]

// Returns a new array without the matching task (BR-004)
deleteTask(tasks: Task[], id: string): Task[]

// Returns tasks matching the filter, preserving order (BR-003)
filterTasks(tasks: Task[], filter: 'all' | 'active' | 'completed'): Task[]

// Returns a unique ID string (see 10.2)
generateId(): string
```

- **Associated requirements:** FR-001, FR-003, FR-004, FR-005, FR-006, BR-001 to BR-004

Type definition: `Task = { id: string, title: string, status: 'active' | 'completed' }`

Notes:
- Functions return new arrays. They never mutate the input. This makes state changes explicit and easy to reason about.
- `updateTaskTitle` and `toggleTaskStatus` on a missing ID return an unchanged copy. The caller does not need to handle "not found" as an exception.

### 5.4 `js/storage.js` (NEW)

- **Responsibility:** Read and write the task array in LocalStorage. Exposes `TodoApp.Storage`.
- **Required changes:** Create the file.
- **Dependencies:** `window.localStorage`. Reports failures to the caller through return values, not exceptions.
- **Interfaces:**

```javascript
STORAGE_KEY = 'todo-app.tasks.v1'

// Returns { tasks: Task[], error: null } on success.
// Returns { tasks: [], error: null } when no data exists or data is corrupted (invalid entries are dropped).
// Returns { tasks: [], error: 'unavailable' } when localStorage cannot be accessed.
load(): { tasks: Task[], error: string | null }

// Returns true on success, false on failure (quota exceeded, unavailable).
save(tasks: Task[]): boolean
```

- **Validation on load:** The stored value must be a JSON array. Each element must be an object with a non-empty string `id`, a string `title`, and a `status` of `'active'` or `'completed'`. Invalid elements are dropped. Valid elements are kept in their stored order.
- **Associated requirements:** FR-007, NFR-001, EC-005, EC-006, R-002, R-003

### 5.5 `js/view.js` (NEW)

- **Responsibility:** Render the list, filter buttons, empty states, and notices. Expose `TodoApp.View`. Bind DOM events and forward them to callbacks supplied by `app.js`.
- **Required changes:** Create the file.
- **Dependencies:** DOM elements in `index.html`.
- **Interfaces:**

```javascript
// Attaches event listeners. Callbacks are supplied by app.js.
init(handlers: {
  onAdd(rawTitle: string): void,
  onToggle(id: string): void,
  onEditSave(id: string, rawTitle: string): void,
  onDelete(id: string): void,
  onFilterChange(filter: string): void
}): void

// Renders visible tasks and the active filter state.
render(visibleTasks: Task[], activeFilter: string, totalCount: number): void

// Shows a message in #notice. Pass null to clear.
showNotice(message: string | null): void

// Clears the input and keeps focus on it.
clearInput(): void
```

- **Rendering rules:**
  - Each `<li>` has a checkbox (status toggle), a text span, an Edit button, and a Delete button.
  - All user text is set with `textContent`. `innerHTML` is never used with task data (NFR-005, EC-012).
  - Empty states: if `totalCount === 0`, show "No tasks yet. Add one above." If `totalCount > 0` but `visibleTasks` is empty, show "No {active|completed} tasks." (EC-007, EC-008).
  - Filter buttons carry `aria-pressed` reflecting the active filter.
- **Edit mode:** Replaces the text span with an `<input>` and shows Save and Cancel buttons. Enter saves. Escape cancels (EC-011).
- **Associated requirements:** FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, NFR-003, NFR-004, NFR-005

### 5.6 `js/app.js` (NEW)

- **Responsibility:** Application entry point. Holds in-memory state, orchestrates model and storage calls, and calls the view. Exposes `TodoApp.App` and calls `init()` on `DOMContentLoaded`.
- **Required changes:** Create the file.
- **Dependencies:** `TodoApp.Model`, `TodoApp.Storage`, `TodoApp.View`.
- **State:**

```javascript
state = {
  tasks: Task[],          // full list, creation order (A-005)
  filter: 'all',          // view-only, not persisted (A-006, OQ-006 provisional)
  editingId: null         // id of task in edit mode, or null
}
```

- **Startup sequence:** `Storage.load()`, then store `tasks`. If `error === 'unavailable'`, show a notice that changes cannot be saved. Set `filter = 'all'`. Call `View.init()` with handlers. Call `render()`.
- **Mutation flow:** Each handler calls one model function, assigns the new array to `state.tasks`, calls `Storage.save()`, and then renders. If `save()` returns `false`, show the save-failure notice but keep the in-memory change (EC-005).
- **Associated requirements:** All FR; FR-007 through `Storage.save`.

## 6. API Design

Not Applicable. The application has no backend and exposes no HTTP endpoints. The only "interface" is the browser-internal `TodoApp.*` namespace, documented in Section 5.

## 7. Database Design

Not Applicable as a relational or document database. Persistence uses LocalStorage, documented below as a storage schema.

### 7.1 Storage Schema

| Key | Value Type | Description |
|-----|------------|-------------|
| `todo-app.tasks.v1` | JSON array of Task objects | Complete task list in creation order |

Task object:

| Field | Type | Required | Constraints | Requirement |
|-------|------|----------|-------------|-------------|
| `id` | string | Yes | Non-empty, unique within the array | Identity (EC-004) |
| `title` | string | Yes | Trimmed; non-empty; no maximum length (OQ-002 open) | FR-001, BR-001 |
| `status` | string | Yes | `'active'` or `'completed'` | BR-001, BR-002 |

```mermaid
erDiagram
    LOCAL_STORAGE ||--o| TASK_LIST : "stores under key todo-app.tasks.v1"
    TASK_LIST ||--o{ TASK : "contains, in creation order"
    TASK {
        string id PK "unique"
        string title "trimmed, non-empty"
        string status "active | completed"
    }
```

### 7.2 Relationships, Keys, Indexes, Constraints

- No foreign keys. Tasks are independent.
- Primary key: `id`. Uniqueness is enforced at generation time (Section 10.2) and checked in validation on load.
- No indexes. Lists are small. Filtering is a linear scan.

### 7.3 Migration Requirements

- None for the first release. The `.v1` suffix in the key reserves a path for future schema changes. A future change must write under a new key or add a migration step in `storage.js`.

### 7.4 Data Integrity

- Every write serializes the complete array, so there are no partial updates.
- Invalid stored entries are dropped on load (Section 5.4), which means the next save removes them.
- Tasks that fail validation are not repaired, so no task text is altered silently.

## 8. User Interface Design

### 8.1 Screens and Components

Single screen, top to bottom:

1. Heading: "Todo Tasks"
2. Add form: text input with label "New task", and an "Add" submit button
3. Filter bar: buttons "All", "Active", "Completed" (`aria-pressed`)
4. Notice region (empty unless a message is active)
5. Task list (`<ul>`) with per-task checkbox, text, Edit, and Delete
6. Empty-state paragraph (hidden when tasks are visible)

### 8.2 Navigation Flow

Single page. No navigation. Filter buttons change the visible list only.

### 8.3 User Interactions

| Interaction | Behavior |
|-------------|----------|
| Submit form (Enter or Add) | Validate title. If valid, add task, clear input, keep focus in input. If invalid, show notice "Please enter a task." and keep input. |
| Check or uncheck a task | Toggle status (FR-005). Task text gets strike-through when completed. |
| Click Edit | Enter edit mode for that row. Input pre-filled. Focus moves to the input. |
| Enter in edit input or Save | Validate. If non-empty, save. If empty, keep original title and show notice "Task text cannot be empty." (EC-002) |
| Escape in edit input or Cancel | Leave edit mode without change (AC-006). |
| Click Delete | Delete immediately with no confirmation (A-004, OQ-005 provisional). |
| Click filter | Set `state.filter` and re-render. |

### 8.4 State Management

- Presentation state (filter, editing ID, notice text) lives in `app.js` and the view's DOM. It is not persisted.
- Task data lives in `state.tasks` and LocalStorage.
- Only one task may be in edit mode at a time. Starting another edit cancels the first without saving.

### 8.5 Form Validation

- Trim leading and trailing whitespace (BR-001).
- Reject empty after trimming (AC-002, EC-001).
- No maximum length is enforced (OQ-002 provisional). The input has no `maxlength` attribute.
- Validation runs in `todoModel.normalizeTitle`. The view only displays messages.

### 8.6 Loading, Empty, Success, and Error States

| State | Display |
|-------|---------|
| Loading | Not required. Storage is synchronous and the list renders on the first frame. No spinner. |
| Empty (no tasks) | "No tasks yet. Add one above." (AC-004) |
| Empty (filter has no matches) | "No active tasks." or "No completed tasks." (EC-007, EC-008) |
| Success | No banner. The list updates in place. The input clears after add. |
| Validation error | `#notice` text: "Please enter a task." or "Task text cannot be empty." |
| Storage unavailable (load) | `#notice`: "Your tasks cannot be saved in this browser. Changes will last only until you close this page." |
| Storage save failed | `#notice`: "Your last change could not be saved. Free up browser storage and try again." |

### 8.7 Responsive Behavior

- Single column with `max-width` around 40rem, centered.
- Filter buttons wrap on narrow viewports.
- Task rows use flex layout. Text wraps. Buttons do not shrink below their touch-friendly size.

### 8.8 Accessibility

- Input has a visible `<label>`.
- Checkbox is a native `<input type="checkbox">` with an associated label (the task text). Keyboard operable by default (NFR-004).
- Icon-free buttons have clear text labels ("Edit", "Delete"). Each button includes the task text in `aria-label`, for example "Delete Buy milk".
- Filter buttons use `aria-pressed`.
- `#notice` uses `role="status"` and `aria-live="polite"`.
- Visible focus indicators on all interactive elements.
- Color is not the only indicator of status: completed tasks use strike-through and a checked checkbox.

## 9. Sequence and Data Flow

### 9.1 Application Load and Restore (UF-006, FR-002, FR-007)

```mermaid
sequenceDiagram
    actor User
    participant Browser
    participant App as app.js
    participant Storage as storage.js
    participant LS as localStorage
    participant View as view.js

    User->>Browser: Open or refresh page
    Browser->>App: DOMContentLoaded
    App->>Storage: load()
    Storage->>LS: getItem('todo-app.tasks.v1')
    LS-->>Storage: JSON string or null
    Storage->>Storage: parse, validate, drop invalid entries
    Storage-->>App: { tasks, error }
    App->>View: init(handlers)
    App->>View: render(filterTasks(tasks, 'all'), 'all', tasks.length)
    View-->>User: Task list displayed
```

### 9.2 Add Task (UF-001, FR-001, AC-001, AC-002)

```mermaid
sequenceDiagram
    actor User
    participant View as view.js
    participant App as app.js
    participant Model as todoModel.js
    participant Storage as storage.js

    User->>View: Submit "Buy milk"
    View->>App: onAdd("Buy milk")
    App->>Model: normalizeTitle("Buy milk")
    alt title is empty after trim
        Model-->>App: null
        App->>View: showNotice("Please enter a task.")
    else valid
        Model-->>App: "Buy milk"
        App->>Model: createTask("Buy milk", generateId)
        Model-->>App: { id, title, status: 'active' }
        App->>App: state.tasks = [...tasks, task]
        App->>Storage: save(state.tasks)
        Storage-->>App: true
        App->>View: render(...); clearInput()
    end
```

### 9.3 Toggle Status and Filter (UF-002, UF-005)

```mermaid
sequenceDiagram
    actor User
    participant View as view.js
    participant App as app.js
    participant Model as todoModel.js
    participant Storage as storage.js

    User->>View: Check task checkbox
    View->>App: onToggle(id)
    App->>Model: toggleTaskStatus(tasks, id)
    Model-->>App: new tasks array
    App->>Storage: save(tasks)
    App->>View: render(filterTasks(tasks, state.filter), state.filter, count)
    User->>View: Click "Completed"
    View->>App: onFilterChange('completed')
    App->>App: state.filter = 'completed'
    App->>View: render(filterTasks(tasks, 'completed'), 'completed', count)
```

### 9.4 Data Flow Summary

User input, then view event, then app handler, then model function (new array), then storage write (serialized array), then render. Reads flow only on startup.

### 9.5 External Systems

None.

## 10. Business Logic Design

### 10.1 Rules to Logic Mapping

| Rule / Requirement | Logic | Location |
|--------------------|-------|----------|
| BR-001 Task has text and Active or Completed status | `Task` shape validated on load and created by `createTask`; `toggleTaskStatus` changes only between two values | `todoModel.js`, `storage.js` |
| BR-002 New task is Active | `createTask` sets `status: 'active'` | `todoModel.js` |
| BR-003 Filters do not change data | `filterTasks` returns a new array; `state.tasks` is never filtered in place | `todoModel.js`, `app.js` |
| BR-004 Permanent delete | `deleteTask` removes the element; `save` writes the array without it | `todoModel.js`, `storage.js` |
| BR-005 Per-origin storage | Uses `window.localStorage` only | `storage.js` |

### 10.2 ID Generation

- Use `crypto.randomUUID()` when available.
- Fall back to `Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)` otherwise.
- Uniqueness is practically guaranteed. `createTask` does not check for collisions because collisions are negligible at this scale.

### 10.3 Processing Steps

Add: normalize, reject if empty, create, append, save, render.
Edit: normalize, if empty keep original and notify, else update title, save, exit edit mode, render.
Delete: remove by id, save, render.
Toggle: flip status by id, save, render.
Filter: set filter, render. No save.
Startup: load, drop invalid entries, render with filter `all`.

### 10.4 State Transitions

```mermaid
stateDiagram-v2
    [*] --> Active: createTask (AC-001)
    Active --> Completed: toggle (AC-008)
    Completed --> Active: toggle (AC-009)
    Active --> [*]: delete (AC-007)
    Completed --> [*]: delete (AC-007)
```

Edit (title change) does not change status (FR-003).

### 10.5 Conditional Behavior

- Empty title on add: no state change, notice shown (AC-002).
- Empty title on edit: original retained, notice shown (EC-002).
- Cancel edit: no state change, no save (AC-006).
- Filter excludes the toggled task: the task disappears on re-render. This is provisional (OQ-007).
- Save returns `false`: in-memory change is kept, notice shown (EC-005).

### 10.6 Edge-Case Handling

| Case | Handling | Requirement |
|------|----------|-------------|
| Whitespace-only input | Trimmed to empty, rejected | EC-001 |
| Duplicate text | Allowed; distinct IDs | EC-004 |
| Last task deleted | Empty state shown | EC-009 |
| Filter empty | Filter-specific empty message | EC-007, EC-008 |
| Corrupted storage | Drop invalid entries; non-array yields empty list | EC-006 |
| Storage disabled | Run in memory; notice on load | EC-005 |
| Quota exceeded | Keep in memory; notice on save | EC-005 |
| HTML in title | Rendered as text | EC-012 |
| Two tabs | Last write wins; no sync | EC-010, OQ-008 |
| Edit another task while editing | First edit discarded, no save | Design decision |

## 11. Security Design

- **Authentication / Authorization:** Not Applicable. Single user, no accounts (A-002).
- **Input sanitization:** Titles are trimmed. All output uses `textContent`, never `innerHTML` with task data. This prevents script injection (NFR-005, EC-012).
- **Content Security Policy:** `default-src 'self'; script-src 'self'; style-src 'self'`, set in `index.html`. Blocks inline scripts and styles and external resources.
- **Data protection:** Data is plain text in LocalStorage (accepted by NFR-005). No secrets, credentials, or personal identifiers are required or stored. Users must not be told the data is encrypted.
- **Access control:** Protected only by the browser's same-origin policy. Other scripts on the same origin can read the data (R-006).
- **Secure communication:** Not Applicable. No network traffic. Hosting over HTTPS is recommended as a deployment practice.
- **Audit logging:** Not Applicable. No requirement.

## 12. Error Handling and Logging

### 12.1 Exception Strategy

- `storage.js` catches all `localStorage` exceptions (`SecurityError`, `QuotaExceededError`, and JSON parse errors). It returns a result object or boolean and never throws to callers.
- `todoModel.js` functions do not throw for expected input. Invalid input returns `null` or an unchanged copy.
- `app.js` handlers do not wrap every call in try/catch. Unexpected programming errors are left to surface in the console.

### 12.2 Error Response Structure

Errors are not transmitted over a network. The internal contract is:
- `Storage.load()` returns `{ tasks, error }` where `error` is `null` or `'unavailable'`.
- `Storage.save()` returns `true` or `false`.
- User-facing messages come only from the message strings in Section 8.6.

### 12.3 Logging

- On storage failure, `storage.js` calls `console.warn` with a short message and the error name. Nothing else is logged.
- No user task text is logged (NFR-005).
- No telemetry or remote logging (no requirement).

### 12.4 Failure Scenarios and Recovery

| Failure | Recovery |
|---------|----------|
| Storage unavailable at load | Start with empty list; notice shown; changes live in memory only |
| Corrupted JSON | Start with empty list; next save overwrites the corrupt value |
| Invalid entries | Dropped on load; valid entries kept |
| Quota exceeded on save | Keep in memory; notice tells user to free space; next successful save persists all changes |
| Browser clears storage | Tasks lost (R-001); documented limitation |

### 12.5 Retry Behavior

No automatic retry. The user may repeat the action. The next successful save writes the full array, which means no change is lost once storage recovers.

## 13. Non-Functional Requirements Design

| NFR | Design Response |
|-----|-----------------|
| NFR-001 Persistence and reliability | Every mutation saves the full array synchronously. Startup loads and validates. Section 7.4 and 12.4 |
| NFR-002 Browser compatibility | Classic scripts, ES2015 syntax (`const`, `let`, arrow functions, template-free), `localStorage`, and `crypto.randomUUID` with fallback. No ES modules, so the app works when opened from `file://`. Evergreen browsers supported (OQ-010 provisional) |
| NFR-003 Usability | One screen, immediate in-place updates, no reload, no confirmation dialogs for single actions, Enter to submit and to save edits |
| NFR-004 Accessibility | Native controls, labels, `aria-pressed`, `aria-live` notices, keyboard support, focus styles (Section 8.8) |
| NFR-005 Security and privacy | CSP, `textContent` rendering, plain-text storage disclosed as a limitation (Section 11) |
| NFR-006 Performance | Full re-render of a small list is well within a frame for a few hundred tasks. Linear filtering. No network. Benchmarking is not required by the requirements |
| Scalability | Not a requirement. Storage limit (~5 MB) bounds the list. Documented as R-002 |
| Maintainability | Separation of model, storage, view, and app. Pure model functions. Namespace per file |

## 14. File-Level Impact Analysis

No existing files are modified or deleted. All files below are NEW.

| File Path | Action | Description | Requirement IDs |
|-----------|--------|-------------|-----------------|
| `index.html` | CREATE | Page shell, CSP meta tag, form, filter bar, list, notice region, script tags | FR-001, FR-002, FR-006, NFR-004, NFR-005 |
| `css/styles.css` | CREATE | Layout, completed styling, focus styles, responsive rules, empty and notice text styles | NFR-002, NFR-003, NFR-004 |
| `js/todoModel.js` | CREATE | Pure domain functions for validation, create, update, toggle, delete, filter, ID generation | FR-001, FR-003, FR-004, FR-005, FR-006 |
| `js/storage.js` | CREATE | LocalStorage adapter with load validation and save result | FR-007, NFR-001 |
| `js/view.js` | CREATE | DOM rendering, event binding, empty states, notices | FR-001 to FR-006, NFR-003, NFR-004, NFR-005 |
| `js/app.js` | CREATE | Entry point, in-memory state, orchestration, startup | FR-001 to FR-007 |

Out of this table: `docs/TAS-1/design.md` and `docs/TAS-1/progress.md` are task artifacts, not application files.

## 15. Implementation Plan

### Step 1: Domain model
- **Objective:** Implement pure task logic.
- **Affected components:** `js/todoModel.js` (NEW)
- **Required changes:** Implement the interface in Section 5.3, including `STATUS` and `FILTER` constants and `normalizeTitle` rules.
- **Dependencies:** None.
- **Requirements:** FR-001, FR-003, FR-004, FR-005, FR-006, BR-001 to BR-004
- **Expected outcome:** All domain functions available on `TodoApp.Model` with no DOM or storage access.

### Step 2: Storage adapter
- **Objective:** Persist and restore tasks safely.
- **Affected components:** `js/storage.js` (NEW)
- **Required changes:** Implement `load` with validation and `save` with try/catch, per Section 5.4.
- **Dependencies:** None (can run in parallel with Step 1).
- **Requirements:** FR-007, NFR-001, EC-005, EC-006
- **Expected outcome:** `TodoApp.Storage` returns the documented result objects and never throws.

### Step 3: Page shell and styles
- **Objective:** Create the static UI structure.
- **Affected components:** `index.html` (NEW), `css/styles.css` (NEW)
- **Required changes:** Markup with IDs in Section 5.1, CSP meta tag, script tags in order: `todoModel.js`, `storage.js`, `view.js`, `app.js`. Styles for completed state, focus, empty state, notice.
- **Dependencies:** None.
- **Requirements:** FR-001, FR-002, FR-006, NFR-002, NFR-003, NFR-004
- **Expected outcome:** Page renders a static layout with no inline scripts or styles.

### Step 4: View layer
- **Objective:** Render tasks and bind events.
- **Affected components:** `js/view.js` (NEW)
- **Required changes:** Implement `init`, `render`, `showNotice`, `clearInput` per Section 5.5. Use `textContent` only. Implement edit mode.
- **Dependencies:** Step 3 (DOM IDs).
- **Requirements:** FR-001 to FR-006, NFR-004, NFR-005
- **Expected outcome:** View renders any given task array and emits callbacks for user intent.

### Step 5: Application wiring
- **Objective:** Connect model, storage, and view.
- **Affected components:** `js/app.js` (NEW)
- **Required changes:** Implement state, startup sequence, and each handler per Sections 5.6 and 9. Call `init` on `DOMContentLoaded`.
- **Dependencies:** Steps 1, 2, and 4.
- **Requirements:** FR-001 to FR-007
- **Expected outcome:** Opening `index.html` loads saved tasks, and every action persists and re-renders.

### Step 6: Verification
- **Objective:** Confirm the implementation meets the acceptance criteria.
- **Affected components:** None modified.
- **Required changes:** Follow Section 16. Manual checks against each AC, plus negative cases. Do not add test scripts unless requested.
- **Dependencies:** Steps 1 to 5.
- **Requirements:** AC-001 to AC-014
- **Expected outcome:** Every AC passes.

## 16. Testing Considerations

No test framework or test configuration exists in the repository. Test framework selection is open (Section 19, OQ-T1). This section defines what must be covered.

| Level | Scope | Maps to |
|-------|-------|---------|
| Unit | `normalizeTitle` (empty, whitespace, trimmed), `createTask` (Active status, ID), `updateTaskTitle` (changes only target, missing ID), `toggleTaskStatus` (both directions), `deleteTask`, `filterTasks` (all, active, completed, order preserved) | AC-001, AC-002, AC-005, AC-008, AC-009, AC-010, AC-011, AC-012 |
| Unit | `Storage.load` with no data, valid data, invalid JSON, non-array JSON, invalid entries, storage throwing `SecurityError` | AC-003, AC-004, AC-013, EC-006 |
| Unit | `Storage.save` success, and failure when `setItem` throws `QuotaExceededError` | AC-013, EC-005 |
| Integration (manual or browser) | Add, edit, toggle, delete, filter, and refresh flows in the browser | AC-001 to AC-014 |
| UI / accessibility | Keyboard-only use: Tab through form, filters, checkboxes, Edit, Delete; Enter and Escape in edit mode; labels read by a screen reader | NFR-004, AC-006 |
| Negative | Whitespace-only add; empty edit; cancelled edit; corrupted storage value; storage disabled; HTML in title (rendered as text) | AC-002, AC-006, EC-001 to EC-012 |
| Security | Confirm the CSP blocks inline scripts; confirm a title like `<img src=x onerror=...>` displays as text | NFR-005, EC-012 |
| Regression | Not Applicable. No existing behavior |  |
| Performance | Spot-check that rendering stays responsive with a few hundred tasks | NFR-006 |
| API testing | Not Applicable. No API |  |

Persistence tests must clear LocalStorage between cases to avoid cross-test contamination.

## 17. Architectural Decisions and Trade-offs

### D-001: Technology stack
- **Problem statement:** The requirements do not define a stack (OQ-011), and the repository has no code.
- **Approaches considered:**
  1. React or Vue SPA with a bundler (Vite)
  2. Vanilla HTML, CSS, and JavaScript with no build step
  3. Vanilla JavaScript with ES modules and a local dev server
- **Selected approach:** Option 2.
- **Rationale:** The feature set is small and client-only. A framework adds dependencies, a build pipeline, and conventions that nothing in the requirements needs. Classic scripts also run when `index.html` is opened from `file://`, which ES modules do not do in most browsers.
- **Advantages:** Zero dependencies. Nothing to install. Easy to read and review.
- **Trade-offs:** Manual DOM rendering is more code than a framework would need. Growth beyond this scope would justify revisiting the decision.
- **Status:** Provisional. Confirm with the user before implementation (see OQ-D1).

### D-002: Module format
- **Problem statement:** Code must be split across files without a bundler.
- **Approaches considered:** ES modules (`import`/`export`), or classic scripts with a shared namespace.
- **Selected approach:** Classic scripts. Each file attaches to `window.TodoApp`.
- **Rationale:** Works from `file://` and needs no server. Load order is set in `index.html`.
- **Advantages:** No server required; no CORS issues.
- **Trade-offs:** Global namespace and manual script order. Mitigated by one namespace name and a documented load order.

### D-003: Rendering strategy
- **Problem statement:** How to keep the DOM in sync with state.
- **Approaches considered:** Targeted DOM patches per change, or full list re-render from state.
- **Selected approach:** Full re-render of the `<ul>` after each change.
- **Rationale:** Simple and correct by construction. The list is small (NFR-006).
- **Advantages:** No stale-DOM bugs; state is the only source for display.
- **Trade-offs:** Re-renders all rows on each change. Acceptable at this size. Edit mode must be preserved across renders (handled by `state.editingId`).

### D-004: Persistence granularity
- **Problem statement:** Store one key per task, or one array?
- **Approaches considered:** One key per task; one array under one key.
- **Selected approach:** One array under `todo-app.tasks.v1`.
- **Rationale:** Atomic writes; single read on startup; simple validation.
- **Advantages:** No index keys to keep consistent.
- **Trade-offs:** Each save writes the whole list. Acceptable under the storage limit.

### D-005: Immutable model functions
- **Problem statement:** How to update tasks safely.
- **Selected approach:** Return new arrays from model functions.
- **Rationale:** Predictable state; easy unit testing; no accidental shared mutation.
- **Trade-offs:** Extra allocation per change. Negligible at this size.

### D-006: Filter state is not persisted
- **Problem statement:** Should the selected filter survive refresh? (OQ-006)
- **Selected approach:** No. Filter resets to All on load (A-006).
- **Rationale:** Matches the requirement's minimum. Can be changed without schema impact because the filter is not in storage.
- **Status:** Provisional.

### D-007: Completed task disappears from Active view immediately
- **Problem statement:** OQ-007.
- **Selected approach:** Re-render immediately with the current filter, so the task leaves the list.
- **Rationale:** Keeps the displayed list consistent with the filter rule (FR-006).
- **Status:** Provisional.

## 18. Dependencies and Configuration Changes

- **Internal dependencies:** `index.html` loads the four scripts and the stylesheet in this order: `todoModel.js`, `storage.js`, `view.js`, `app.js`.
- **External dependencies:** None at runtime. No npm packages.
- **New libraries:** None.
- **Environment variables:** None.
- **Configuration changes:** None. No config files are created. No `package.json` is needed.
- **Dependency version constraints:** Browser support as in NFR-002. Requires `localStorage`. `crypto.randomUUID` is optional.
- **Deployment considerations:** Any static file host works. Serve over HTTPS. The page can also be opened directly from disk.
- **Backward compatibility:** Not Applicable. First version. The `.v1` key suffix supports future migrations.

## 19. Assumptions, Risks, and Open Questions

### 19.1 Technical Assumptions
- **TA-001:** The target runtime is a modern evergreen browser with `localStorage` enabled.
- **TA-002:** The repository will hold this app at its root or in a folder chosen during implementation. Folder placement is not specified; the file list in Section 14 assumes the repository root.
- **TA-003:** No existing code will conflict with the file names chosen.

### 19.2 Implementation Risks

| ID | Risk | Mitigation |
|----|------|------------|
| TR-001 | Script load order errors (namespace not defined) | Fixed order in `index.html`; `app.js` reads only from the namespace after `DOMContentLoaded` |
| TR-002 | Edit mode lost on re-render | Store `state.editingId`; view renders input when the ID matches |
| TR-003 | Storage exceptions in strict or private modes | All access inside try/catch in `storage.js` |
| TR-004 | XSS through task text | `textContent` only; CSP in place |
| TR-005 | Multi-tab overwrite (R-004) | Accepted for v1 (last write wins). Optional `storage` event listener in a later task |

### 19.3 Potential Backward Compatibility Issues
None. First release.

### 19.4 Open Design Questions

| ID | Question | Blocking? | Design Position |
|----|----------|-----------|-----------------|
| OQ-D1 | Confirm the stack in D-001 (vanilla HTML/CSS/JS, no build) | No (recommended to confirm) | Proceed with vanilla; change only if the user requires a framework |
| OQ-T1 | Which test framework should be used (none exists)? | No | Test cases are defined in Section 16; the framework choice can be made during implementation |
| OQ-002 (req) | Max task length | No | No limit |
| OQ-003 (req) | Feedback on invalid input | No | Inline notice |
| OQ-004 (req) | Empty edit | No | Rejected; original kept |
| OQ-005 (req) | Delete confirmation | No | No confirmation |
| OQ-006 (req) | Filter persistence | No | Not persisted (D-006) |
| OQ-007 (req) | Filter exclusion timing | No | Immediate (D-007) |
| OQ-008 (req) | Multi-tab | No | Last write wins (TR-005) |
| OQ-009 (req) | Ordering | No | Creation order (A-005) |
| OQ-010 (req) | Browser versions | No | Evergreen browsers |
| OQ-012 (req) | Editing completed tasks | No | Allowed (FR-003 does not exclude it) |

No blocking technical issues remain. Implementation may start once OQ-D1 is confirmed.

## 20. Requirements Traceability Matrix

| Requirement ID | Design Component | Design Section | Acceptance Criteria | Coverage Status |
|----------------|------------------|----------------|---------------------|-----------------|
| FR-001 | `todoModel.js` (`normalizeTitle`, `createTask`), `view.js` (form), `app.js` (`onAdd`) | 5.3, 5.5, 5.6, 9.2, 10.1 | AC-001, AC-002 | COVERED |
| FR-002 | `app.js` (startup), `view.js` (`render`, empty states), `storage.js` (`load`) | 5.4, 5.5, 8.6, 9.1 | AC-003, AC-004 | COVERED |
| FR-003 | `todoModel.js` (`updateTaskTitle`), `view.js` (edit mode), `app.js` (`onEditSave`) | 5.3, 5.5, 8.3 | AC-005, AC-006 | COVERED |
| FR-004 | `todoModel.js` (`deleteTask`), `view.js` (Delete button), `app.js` (`onDelete`) | 5.3, 5.5, 10.1 | AC-007 | COVERED |
| FR-005 | `todoModel.js` (`toggleTaskStatus`), `view.js` (checkbox), `app.js` (`onToggle`) | 5.3, 9.3, 10.4 | AC-008, AC-009 | COVERED |
| FR-006 | `todoModel.js` (`filterTasks`), `view.js` (filter bar), `app.js` (`onFilterChange`) | 5.3, 9.3, 10.5 | AC-010, AC-011, AC-012 | COVERED |
| FR-007 | `storage.js` (`load`, `save`), `app.js` (save after each mutation) | 5.4, 7, 9.1, 12.4 | AC-013, AC-014 | COVERED |
| NFR-001 | `storage.js`, `app.js` | 7.4, 12.4, 13 | AC-013, AC-014 | COVERED |
| NFR-002 | `index.html` (classic scripts), `css/styles.css` | 13, 18 | Not Applicable (recommendation; no AC) | COVERED |
| NFR-003 | `view.js`, `app.js` | 8.3, 13 | Not Applicable (recommendation; no AC) | COVERED |
| NFR-004 | `index.html`, `view.js`, `css/styles.css` | 8.8, 13 | AC-006 (keyboard Escape path) | COVERED |
| NFR-005 | `index.html` (CSP), `view.js` (`textContent`), `storage.js` (no logging of content) | 11, 12.3 | Not Applicable (recommendation; EC-012) | COVERED |
| NFR-006 | `view.js`, `todoModel.js` (linear filter) | 13, 16 | Not Applicable (recommendation; no AC) | COVERED |

All seven functional requirements and all six non-functional requirements are covered. No requirement is blocked. Business rules BR-001 to BR-005 are mapped in Section 10.1.

## Design Validation Summary

- Requirement IDs preserved from `requirements.md`.
- No existing files were referenced because none exist. Repository inspection is recorded in Section 2.
- Proposed components are all marked NEW.
- Architectural decisions D-001 to D-007 are documented with rationale.
- Security (Section 11) and error handling (Section 12) are addressed.
- The implementation plan (Section 15) is ordered with dependencies.
- Every AC from `requirements.md` is referenced in Section 16 or Section 20.
