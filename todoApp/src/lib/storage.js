export const STORAGE_KEY = 'todo-app.tasks.v1';

const VALID_STATUSES = ['active', 'completed'];

function isValidTask(item) {
  return (
    item !== null &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.title === 'string' &&
    item.title.trim().length > 0 &&
    VALID_STATUSES.includes(item.status) &&
    typeof item.createdAt === 'string' &&
    typeof item.updatedAt === 'string'
  );
}

function getStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// Returns { tasks, error }. Invalid entries are dropped. Read failures yield an empty list plus a message.
export function loadTasks() {
  const storage = getStorage();
  if (!storage) {
    return { tasks: [], error: 'Storage is unavailable. Tasks will not be saved.' };
  }
  let raw;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { tasks: [], error: 'Saved tasks could not be read.' };
  }
  if (raw === null) {
    return { tasks: [], error: null };
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { tasks: [], error: 'Saved tasks were corrupted and have been ignored.' };
  }
  if (!Array.isArray(parsed)) {
    return { tasks: [], error: 'Saved tasks were corrupted and have been ignored.' };
  }
  return { tasks: parsed.filter(isValidTask), error: null };
}

// Returns true on success, false on failure. Never throws.
export function saveTasks(tasks) {
  const storage = getStorage();
  if (!storage) {
    return false;
  }
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}
