# Project Overview

## 1. Purpose

A web-based todo list application that lets a user add, view, edit, delete, complete, and filter daily tasks. Tasks persist across browser refreshes.

## 2. Current Scope

| Task | Status | Documents |
|------|--------|-----------|
| TAS-1: Todo task management | Implemented | [requirements.md](./TAS-1/requirements.md), [design.md](./TAS-1/design.md), [implementation.md](./TAS-1/implementation.md), [progress.md](./TAS-1/progress.md) |

## 3. Tech Stack

| Layer | Technology | Version | Role |
|-------|------------|---------|------|
| Frontend UI | React | 19 | Component-based user interface |
| Styling | Tailwind CSS | 4 | Utility-first CSS |
| Frontend build | Vite | 8 | Dev server and production build |
| React build plugin | @vitejs/plugin-react | 6 | JSX and Fast Refresh |
| Backend runtime | Node.js | 20 or later | Server runtime |
| Backend framework | Express | 5 | Static file serving and API routes |
| Client persistence | Browser LocalStorage | Web standard | Stores tasks under `todo-app.tasks.v1` |
| Package manager | npm | 10 or later | Dependency management and scripts |

## 4. Architecture

```
Browser
 ├── React app (src/)                       Task UI and state
 │    ├── lib/todoModel.js                  Pure task logic
 │    └── lib/storage.js  ──────────────►   LocalStorage (persistence)
 │
 └── HTTP ──► Express server (server/)
               ├── GET /api/health          Health check
               ├── GET /*                   Serves dist/ (built React app)
               └── fallback                 Returns index.html for client routes
```

- Tasks are owned by the browser. The server does not store or process tasks.
- In development, Vite serves the frontend on port 5173 and proxies `/api` to the Express server on port 3001.

## 5. Repository Layout

```
praveen-codemie/
├── docs/
│   ├── project-overview.md     This document
│   └── TAS-1/                  Requirements, design, implementation, and progress for TAS-1
└── todoApp/                    Application source
    ├── index.html
    ├── vite.config.js
    ├── package.json
    ├── server/index.js         Express server
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx
        ├── components/         TodoForm, FilterBar, TodoItem
        └── lib/                todoModel.js, storage.js
```

## 6. Data Model

Task object, stored as a JSON array under LocalStorage key `todo-app.tasks.v1`:

| Field | Type | Rules |
|-------|------|-------|
| `id` | string | Unique. Generated with `crypto.randomUUID()` when available. |
| `title` | string | Trimmed. Must not be empty. |
| `status` | string | `active` or `completed`. |
| `createdAt` | string (ISO 8601) | Set on creation. |
| `updatedAt` | string (ISO 8601) | Set on any change. |

## 7. Commands

Run from `todoApp/`:

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies |
| `npm run dev` | Start the Vite dev server (http://localhost:5173) |
| `npm run start:dev` | Start the Express server with file watching (port 3001) |
| `npm run build` | Create the production build in `dist/` |
| `npm start` | Serve `dist/` and the API (http://localhost:3001) |

## 8. Conventions

- Frontend code is React function components with Tailwind utility classes.
- Pure business logic lives in `src/lib/` and is free of React and DOM dependencies.
- Task text is rendered through React, which escapes it. Do not use `dangerouslySetInnerHTML` for task data.
- Only comment code that needs clarification.
- No automated tests are included yet.

## 9. Requirements Reference

- Functional requirements: FR-001 to FR-007
- Non-functional requirements: NFR-001 to NFR-006
- Acceptance criteria: AC-001 to AC-014
- Full detail: [TAS-1/requirements.md](./TAS-1/requirements.md)

## 10. Open Items

- Manual browser verification of TAS-1 flows (not run).
- Non-blocking open questions in [TAS-1/requirements.md](./TAS-1/requirements.md) Section 12.
- Multi-tab writes use last-write-wins.
