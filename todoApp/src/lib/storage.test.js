import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY, loadTasks, saveTasks } from './storage.js';

const VALID_TASK = {
  id: 'a',
  title: 'Buy milk',
  status: 'active',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function createMemoryStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe('storage (FR-007, AC-013, AC-014)', () => {
  let storage;

  beforeEach(() => {
    storage = createMemoryStorage();
    vi.stubGlobal('localStorage', storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('saves tasks under the documented key and loads them back unchanged', () => {
    const tasks = [VALID_TASK, { ...VALID_TASK, id: 'b', status: 'completed' }];

    expect(saveTasks(tasks)).toBe(true);
    expect(JSON.parse(storage.getItem(STORAGE_KEY))).toEqual(tasks);
    expect(loadTasks()).toEqual({ tasks, error: null });
  });

  it('returns an empty list without an error when nothing is saved (AC-004)', () => {
    expect(loadTasks()).toEqual({ tasks: [], error: null });
  });

  it('reports corrupted JSON and returns an empty list (EC-006)', () => {
    storage.setItem(STORAGE_KEY, '{not json');

    expect(loadTasks()).toEqual({
      tasks: [],
      error: 'Saved tasks were corrupted and have been ignored.',
    });
  });

  it('reports a non-array payload as corrupted (EC-006)', () => {
    storage.setItem(STORAGE_KEY, JSON.stringify({ id: 'a' }));

    expect(loadTasks().tasks).toEqual([]);
    expect(loadTasks().error).toMatch(/corrupted/);
  });

  it('drops entries with an invalid status, missing title, or wrong types', () => {
    const invalid = [
      { ...VALID_TASK, id: 'bad-status', status: 'archived' },
      { ...VALID_TASK, id: 'blank-title', title: '   ' },
      { ...VALID_TASK, id: 'no-created', createdAt: undefined },
      null,
      'text',
    ];
    storage.setItem(STORAGE_KEY, JSON.stringify([VALID_TASK, ...invalid]));

    expect(loadTasks().tasks).toEqual([VALID_TASK]);
  });

  it('returns a message and no tasks when storage is unavailable', () => {
    vi.stubGlobal('localStorage', undefined);

    expect(loadTasks()).toEqual({
      tasks: [],
      error: 'Storage is unavailable. Tasks will not be saved.',
    });
    expect(saveTasks([VALID_TASK])).toBe(false);
  });

  it('returns a message when reading storage throws', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
    });

    expect(loadTasks()).toEqual({ tasks: [], error: 'Saved tasks could not be read.' });
  });

  it('returns false instead of throwing when the quota is exceeded (EC-005)', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError');
      },
    });

    expect(saveTasks([VALID_TASK])).toBe(false);
  });
});
