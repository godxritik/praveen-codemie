import { describe, expect, it } from 'vitest';
import {
  createTask,
  deleteTask,
  filterTasks,
  normalizeTitle,
  toggleTaskStatus,
  updateTaskTitle,
} from './todoModel.js';

const NOW = '2026-01-01T00:00:00.000Z';
const LATER = '2026-01-02T00:00:00.000Z';

function makeTasks() {
  return [
    { id: 'a', title: 'Buy milk', status: 'active', createdAt: NOW, updatedAt: NOW },
    { id: 'b', title: 'Write report', status: 'completed', createdAt: NOW, updatedAt: NOW },
    { id: 'c', title: 'Call Sam', status: 'active', createdAt: NOW, updatedAt: NOW },
  ];
}

describe('normalizeTitle', () => {
  it('trims surrounding whitespace', () => {
    expect(normalizeTitle('  Buy milk  ')).toBe('Buy milk');
  });

  it.each([['   '], [''], [null], [undefined], [42]])('returns an empty string for invalid input %j', (input) => {
    expect(normalizeTitle(input)).toBe('');
  });
});

describe('createTask (FR-001, BR-002)', () => {
  it('creates an Active task with trimmed text and timestamps', () => {
    const task = createTask('  Buy milk ', NOW);

    expect(task).toEqual({
      id: expect.any(String),
      title: 'Buy milk',
      status: 'active',
      createdAt: NOW,
      updatedAt: NOW,
    });
  });

  it('generates a unique id for each task', () => {
    const first = createTask('One', NOW);
    const second = createTask('Two', NOW);

    expect(first.id).not.toBe(second.id);
  });

  it.each([[''], ['   '], [undefined]])('returns null and creates nothing for input %j (AC-002)', (input) => {
    expect(createTask(input, NOW)).toBeNull();
  });
});

describe('updateTaskTitle (FR-003)', () => {
  it('changes only the matching task title and updatedAt', () => {
    const tasks = makeTasks();
    const updated = updateTaskTitle(tasks, 'a', '  Buy oat milk ', LATER);

    expect(updated[0]).toEqual({ ...tasks[0], title: 'Buy oat milk', updatedAt: LATER });
    expect(updated.slice(1)).toEqual(tasks.slice(1));
  });

  it('keeps the status unchanged (FR-003)', () => {
    const updated = updateTaskTitle(makeTasks(), 'b', 'Final report', LATER);

    expect(updated[1].status).toBe('completed');
  });

  it('returns the original list for an empty title (EC-002)', () => {
    const tasks = makeTasks();

    expect(updateTaskTitle(tasks, 'a', '   ', LATER)).toBe(tasks);
  });

  it('does not mutate the input array', () => {
    const tasks = makeTasks();
    const snapshot = structuredClone(tasks);

    updateTaskTitle(tasks, 'a', 'Changed', LATER);

    expect(tasks).toEqual(snapshot);
  });
});

describe('toggleTaskStatus (FR-005)', () => {
  it('marks an Active task as Completed', () => {
    const toggled = toggleTaskStatus(makeTasks(), 'a', LATER);

    expect(toggled[0]).toMatchObject({ status: 'completed', updatedAt: LATER });
  });

  it('marks a Completed task as Active', () => {
    const toggled = toggleTaskStatus(makeTasks(), 'b', LATER);

    expect(toggled[1]).toMatchObject({ status: 'active', updatedAt: LATER });
  });

  it('leaves the other tasks unchanged', () => {
    const tasks = makeTasks();
    const toggled = toggleTaskStatus(tasks, 'a', LATER);

    expect(toggled.slice(1)).toEqual(tasks.slice(1));
  });

  it('returns an equal list when the id does not exist', () => {
    const tasks = makeTasks();

    expect(toggleTaskStatus(tasks, 'missing', LATER)).toEqual(tasks);
  });
});

describe('deleteTask (FR-004)', () => {
  it('removes only the task with the given id', () => {
    const remaining = deleteTask(makeTasks(), 'b');

    expect(remaining.map((task) => task.id)).toEqual(['a', 'c']);
  });

  it('returns an empty list when the last task is deleted (EC-009)', () => {
    const remaining = deleteTask([makeTasks()[0]], 'a');

    expect(remaining).toEqual([]);
  });

  it('keeps all tasks when the id does not exist', () => {
    expect(deleteTask(makeTasks(), 'missing')).toHaveLength(3);
  });
});

describe('filterTasks (FR-006, BR-003)', () => {
  it('returns every task for "all"', () => {
    expect(filterTasks(makeTasks(), 'all')).toHaveLength(3);
  });

  it('returns only Active tasks for "active" (AC-011)', () => {
    const result = filterTasks(makeTasks(), 'active');

    expect(result.map((task) => task.id)).toEqual(['a', 'c']);
  });

  it('returns only Completed tasks for "completed" (AC-012)', () => {
    const result = filterTasks(makeTasks(), 'completed');

    expect(result.map((task) => task.id)).toEqual(['b']);
  });

  it('returns an empty list when no task matches (EC-008)', () => {
    const allActive = makeTasks().filter((task) => task.status === 'active');

    expect(filterTasks(allActive, 'completed')).toEqual([]);
  });

  it('returns a new array so the stored list is never the filter result', () => {
    const tasks = makeTasks();

    expect(filterTasks(tasks, 'all')).not.toBe(tasks);
  });
});
