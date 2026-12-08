import { useState, type FormEvent } from 'react';
import { Plus, CalendarDays } from 'lucide-react';
import type { Priority } from '../types/todo';
import clsx from 'clsx';

interface Props {
  onAdd: (input: { title: string; priority: Priority; dueDate: string | null }) => void;
  isPending: boolean;
}

const priorityStyles: Record<Priority, string> = {
  low: 'data-[active=true]:bg-emerald-500/20 data-[active=true]:text-emerald-300 data-[active=true]:border-emerald-500/40',
  medium: 'data-[active=true]:bg-amber-500/20 data-[active=true]:text-amber-300 data-[active=true]:border-amber-500/40',
  high: 'data-[active=true]:bg-rose-500/20 data-[active=true]:text-rose-300 data-[active=true]:border-rose-500/40',
};

export function TodoForm({ onAdd, isPending }: Props) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd({ title: trimmed, priority, dueDate: dueDate ? new Date(dueDate).toISOString() : null });
    setTitle('');
    setDueDate('');
    setPriority('medium');
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          maxLength={200}
          aria-label="New todo title"
          className="h-12 flex-1 rounded-xl border border-white/10 bg-slate-900/60 px-4 text-base placeholder-slate-500 outline-none transition-colors focus:border-indigo-400/50"
        />
        <button
          type="submit"
          disabled={isPending || !title.trim()}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={18} strokeWidth={2.5} />
          Add
        </button>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <span className="mr-1 font-medium uppercase tracking-wide">Priority</span>
        {(['low', 'medium', 'high'] as Priority[]).map((p) => (
          <button
            key={p}
            type="button"
            data-active={priority === p}
            onClick={() => setPriority(p)}
            className={clsx(
              'rounded-full border border-white/10 px-3 py-1.5 capitalize text-slate-300 transition',
              priorityStyles[p]
            )}
          >
            {p}
          </button>
        ))}

        <label className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 transition-colors focus-within:border-indigo-400/50 hover:border-white/20">
          <CalendarDays size={14} className="text-slate-400" />
          <input
            type="date"
            aria-label="Due date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="bg-transparent text-slate-300 outline-none [color-scheme:dark]"
          />
        </label>
      </div>
    </form>
  );
}
