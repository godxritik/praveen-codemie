import { useEffect, useRef, useState } from 'react';

const BUTTON =
  'rounded border px-3 py-1 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400';

// Mounted only while editing, so the draft starts from the current title each time.
function EditRow({ title, onSave, onCancel }) {
  const [draft, setDraft] = useState(title);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border border-slate-300 bg-white p-3">
      <input
        ref={inputRef}
        type="text"
        aria-label="Edit task text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            onSave(draft);
          } else if (event.key === 'Escape') {
            event.preventDefault();
            onCancel();
          }
        }}
        className="min-w-0 flex-1 basis-40 rounded border border-slate-400 px-2 py-1"
      />
      <button type="button" aria-label={`Save ${title}`} onClick={() => onSave(draft)} className={`${BUTTON} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`}>
        Save
      </button>
      <button type="button" aria-label={`Cancel editing ${title}`} onClick={onCancel} className={`${BUTTON} border-slate-400 bg-white text-slate-800 hover:bg-slate-200`}>
        Cancel
      </button>
    </li>
  );
}

export default function TodoItem({ task, isEditing, onToggle, onEditStart, onEditSave, onEditCancel, onDelete }) {
  if (isEditing) {
    return <EditRow title={task.title} onSave={onEditSave} onCancel={onEditCancel} />;
  }

  const completed = task.status === 'completed';

  return (
    <li className="flex flex-wrap items-center gap-2 rounded-md border border-slate-300 bg-white p-3">
      <input
        type="checkbox"
        className="h-5 w-5 shrink-0"
        checked={completed}
        onChange={onToggle}
        aria-label={`Mark "${task.title}" as ${completed ? 'active' : 'completed'}`}
      />
      <span className={`min-w-0 flex-1 basis-40 break-words ${completed ? 'text-slate-500 line-through' : 'text-slate-900'}`}>
        {task.title}
      </span>
      <button type="button" aria-label={`Edit ${task.title}`} onClick={onEditStart} className={`${BUTTON} border-slate-400 bg-white text-slate-800 hover:bg-slate-200`}>
        Edit
      </button>
      <button type="button" aria-label={`Delete ${task.title}`} onClick={onDelete} className={`${BUTTON} border-red-700 bg-white text-red-700 hover:bg-red-50`}>
        Delete
      </button>
    </li>
  );
}
