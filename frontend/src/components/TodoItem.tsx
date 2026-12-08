import { useEffect, useRef, useState } from 'react';
import { Check, Trash2, Pencil, X, CalendarClock, Flag } from 'lucide-react';
import type { Todo } from '../types/todo';
import { useDeleteTodo, useToggleTodo, useUpdateTodo } from '../hooks/useTodos';
import clsx from 'clsx';

const priorityDot: Record<Todo['priority'], string> = {
  high: 'text-rose-400',
  medium: 'text-amber-400',
  low: 'text-emerald-400',
};

export function TodoItem({ todo }: { todo: Todo }) {
  const toggle = useToggleTodo();
  const update = useUpdateTodo();
  const remove = useDeleteTodo();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commitEdit = () => {
    const trimmed = draft.trim();
    setEditing(false);
    if (trimmed && trimmed !== todo.title) {
      update.mutate({ id: todo.id, patch: { title: trimmed } });
    } else {
      setDraft(todo.title);
    }
  };

  const dueLabel = todo.dueDate
    ? new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(todo.dueDate))
    : null;
  const isOverdue = todo.dueDate && !todo.completed && new Date(todo.dueDate).getTime() < Date.now();

  return (
    <li
      className={clsx(
        'todo-row group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur',
        todo.completed && 'opacity-60'
      )}
    >
      <button
        role="checkbox"
        aria-checked={todo.completed}
        aria-label={todo.completed ? 'Mark as not done' : 'Mark as done'}
        onClick={() => toggle.mutate(todo.id)}
        className={clsx(
          'flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors',
          todo.completed
            ? 'border-indigo-400 bg-indigo-500 text-white'
            : 'border-white/20 text-transparent hover:border-indigo-400'
        )}
      >
        <Check size={16} strokeWidth={3} />
      </button>

      <div className="min-w-0 flex-1">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            maxLength={200}
            aria-label="Edit todo"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commitEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEdit();
              if (e.key === 'Escape') {
                setDraft(todo.title);
                setEditing(false);
              }
            }}
            className="h-9 w-full rounded-lg border border-indigo-400/40 bg-slate-900/70 px-2 outline-none"
          />
        ) : (
          <p
            onDoubleClick={() => setEditing(true)}
            className={clsx(
              'truncate text-[15px] leading-6',
              todo.completed && 'line-through decoration-slate-500'
            )}
            title={todo.title}
          >
            {todo.title}
          </p>
        )}
        <div className="mt-0.5 flex items-center gap-3 text-[11px] text-slate-500">
          <span className={clsx('inline-flex items-center gap-1 capitalize', priorityDot[todo.priority])}>
            <Flag size={11} fill="currentColor" /> {todo.priority}
          </span>
          {dueLabel && (
            <span className={clsx('inline-flex items-center gap-1', isOverdue && 'font-semibold text-rose-400')}>
              <CalendarClock size={11} /> {dueLabel}
              {isOverdue && ' · overdue'}
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
        {editing ? (
          <button
            onClick={() => { setDraft(todo.title); setEditing(false); }}
            aria-label="Cancel edit"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
          >
            <X size={16} />
          </button>
        ) : (
          <>
            <button
              onClick={() => setEditing(true)}
              aria-label="Edit todo"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
            >
              <Pencil size={16} />
            </button>
            <button
              onClick={() => remove.mutate(todo.id)}
              aria-label="Delete todo"
              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300"
            >
              <Trash2 size={16} />
            </button>
          </>
        )}
      </div>
    </li>
  );
}
