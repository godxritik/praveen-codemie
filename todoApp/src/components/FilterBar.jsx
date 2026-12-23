import { FILTERS } from '../lib/todoModel.js';

const LABELS = { all: 'All', active: 'Active', completed: 'Completed' };

export default function FilterBar({ activeFilter, onChange }) {
  return (
    <div role="group" aria-label="Filter tasks" className="my-5 flex flex-wrap gap-2">
      {FILTERS.map((filter) => {
        const pressed = filter === activeFilter;
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(filter)}
            className={`rounded border px-3 py-2 font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              pressed
                ? 'border-slate-800 bg-slate-800 text-white'
                : 'border-slate-400 bg-white text-slate-800 hover:bg-slate-200'
            }`}
          >
            {LABELS[filter]}
          </button>
        );
      })}
    </div>
  );
}
