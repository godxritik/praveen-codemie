export const FILTERS = ['all', 'active', 'completed'];

export function normalizeTitle(title) {
  return typeof title === 'string' ? title.trim() : '';
}

export function generateId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `task-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createTask(title, now = new Date().toISOString()) {
  const normalized = normalizeTitle(title);
  if (!normalized) {
    return null;
  }
  return { id: generateId(), title: normalized, status: 'active', createdAt: now, updatedAt: now };
}

export function updateTaskTitle(tasks, id, title, now = new Date().toISOString()) {
  const normalized = normalizeTitle(title);
  if (!normalized) {
    return tasks;
  }
  return tasks.map((task) =>
    task.id === id ? { ...task, title: normalized, updatedAt: now } : task,
  );
}

export function toggleTaskStatus(tasks, id, now = new Date().toISOString()) {
  return tasks.map((task) => {
    if (task.id !== id) {
      return task;
    }
    const status = task.status === 'completed' ? 'active' : 'completed';
    return { ...task, status, updatedAt: now };
  });
}

export function deleteTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function filterTasks(tasks, filter) {
  if (filter === 'active' || filter === 'completed') {
    return tasks.filter((task) => task.status === filter);
  }
  return tasks.slice();
}
