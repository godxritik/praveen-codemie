import { useState } from 'react';

export default function TodoForm({ onAdd }) {
  const [value, setValue] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (onAdd(value)) {
      setValue('');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-4">
      <label htmlFor="todo-input" className="mb-1 block font-semibold text-slate-700">
        New task
      </label>
      <div className="flex gap-2">
        <input
          id="todo-input"
          type="text"
          autoComplete="off"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="min-w-0 flex-1 rounded border border-slate-400 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          Add
        </button>
      </div>
    </form>
  );
}
