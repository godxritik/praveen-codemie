# Todo Tasks

A todo list built with React and Tailwind CSS on the frontend and Node.js (Express) on the backend. Tasks are stored in the browser's LocalStorage, so they persist after a refresh.

## Prerequisites

- Node.js 20 or later
- npm

## Setup

```bash
cd todoApp
npm install
```

## Development

Runs the Vite dev server with hot reload on http://localhost:5173. Requests to `/api` are proxied to the Node server on port 3001, so start it in a second terminal:

```bash
npm run dev          # terminal 1: frontend
npm run start:dev    # terminal 2: backend (optional, only needed for /api)
```

## Production

```bash
npm run build        # creates dist/
npm start            # serves dist/ and the API on http://localhost:3001
```

## Features

- Add a task
- View all tasks
- Edit and delete tasks (Enter saves, Escape cancels while editing)
- Mark a task as completed or active
- Filter tasks by All, Active, and Completed

## Project structure

```
todoApp/
├── index.html              Vite entry page
├── vite.config.js          React and Tailwind plugins, /api proxy
├── server/index.js         Express server: static dist/, GET /api/health, SPA fallback
└── src/
    ├── main.jsx            React bootstrap
    ├── index.css           Tailwind import
    ├── App.jsx             Task state, filters, persistence orchestration
    ├── components/
    │   ├── TodoForm.jsx    Add-task form
    │   ├── FilterBar.jsx   All / Active / Completed buttons
    │   └── TodoItem.jsx    Task row, with inline edit mode
    └── lib/
        ├── todoModel.js    Pure task functions
        └── storage.js      LocalStorage load and save
```

## Storage

Tasks are stored under the LocalStorage key `todo-app.tasks.v1` as a JSON array of `{ id, title, status, createdAt, updatedAt }`. Entries that do not match this shape are dropped on load.

The backend does not store tasks. It serves the app and the health endpoint only.
