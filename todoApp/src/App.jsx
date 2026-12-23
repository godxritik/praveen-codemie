import { useState } from 'react';
import {
  createTask,
  deleteTask,
  filterTasks,
  normalizeTitle,
  toggleTaskStatus,
  updateTaskTitle,
} from './lib/todoModel.js';
import { loadTasks, saveTasks } from './lib/storage.js';
import TodoForm from './components/TodoForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import TodoItem from './components/TodoItem.jsx';

const MSG_EMPTY_TITLE = 'Please enter a task.';
const MSG_EMPTY_EDIT = 'Task text cannot be empty.';
const MSG_SAVE_FAILED = 'Your last change could not be saved. Free up browser storage and try again.';

const EMPTY_MESSAGES = {
  all: 'No tasks yet. Add one above.',
  active: 'No active tasks.',
  completed: 'No completed tasks.',
};

export default function App() {
  const [initial] = useState(loadTasks);
  const [tasks, setTasks] = useState(initial.tasks);
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [notice, setNotice] = useState(initial.error);

  // Persists the list. A failed save keeps the in-memory change and shows a notice.
  function commit(nextTasks) {
    setTasks(nextTasks);
    if (saveTasks(nextTasks)) {
      setNotice(null);
    } else {
      setNotice(MSG_SAVE_FAILED);
    }
  }

  function handleAdd(rawTitle) {
    const task = createTask(rawTitle);
    if (!task) {
      setNotice(MSG_EMPTY_TITLE);
      return false;
    }
    commit([...tasks, task]);
    return true;
  }

  function handleToggle(id) {
    commit(toggleTaskStatus(tasks, id));
  }

  function handleDelete(id) {
    if (editingId === id) {
      setEditingId(null);
    }
    commit(deleteTask(tasks, id));
  }

  function handleEditSave(id, rawTitle) {
    const normalized = normalizeTitle(rawTitle);
    const current = tasks.find((task) => task.id === id);
    setEditingId(null);
    if (!normalized) {
      setNotice(MSG_EMPTY_EDIT);
    } else if (current && current.title !== normalized) {
      commit(updateTaskTitle(tasks, id, normalized));
    } else {
      setNotice(null);
    }
  }

  const visibleTasks = filterTasks(tasks, filter);
  const emptyMessage =
    visibleTasks.length === 0 ? (tasks.length === 0 ? EMPTY_MESSAGES.all : EMPTY_MESSAGES[filter]) : null;

  return (
    <main className="mx-auto my-8 max-w-xl px-4">
      <h1 className="mb-4 text-3xl font-bold text-slate-800">Todo Tasks</h1>

      <TodoForm onAdd={handleAdd} />

      <FilterBar activeFilter={filter} onChange={setFilter} />

      {notice && (
        <p role="status" aria-live="polite" className="mb-4 rounded border-l-4 border-red-700 bg-red-100 px-3 py-2 text-red-900">
          {notice}
        </p>
      )}

      <ul className="space-y-2">
        {visibleTasks.map((task) => (
          <TodoItem
            key={task.id}
            task={task}
            isEditing={task.id === editingId}
            onToggle={() => handleToggle(task.id)}
            onEditStart={() => {
              setNotice(null);
              setEditingId(task.id);
            }}
            onEditSave={(title) => handleEditSave(task.id, title)}
            onEditCancel={() => {
              setEditingId(null);
              setNotice(null);
            }}
            onDelete={() => handleDelete(task.id)}
          />
        ))}
      </ul>

      {emptyMessage && <p className="py-6 text-center text-slate-600">{emptyMessage}</p>}
    </main>
  );
}
